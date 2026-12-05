import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validate-request.js';
import { idParamsSchema } from '../admin/admin.validation.js';
import { notFound, recordAudit, searchRegex, sendData } from '../admin/admin.helpers.js';
import { User, USER_ROLES } from './user.model.js';
import { userRoleUpdateSchema, userStatusUpdateSchema } from '../admin/admin.validation.js';

export const userAdminRouter = Router();

const userQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  role: z.enum(USER_ROLES).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED']).optional(),
});

const publicFields = 'name email phone role status createdAt updatedAt';

userAdminRouter.get('/', validateRequest(userQuerySchema, 'query'), async (request, response) => {
  const { q, role, status } = request.query as z.infer<typeof userQuerySchema>;
  const filter: Record<string, unknown> = {};
  if (q) {
    filter.$or = [{ name: searchRegex(q) }, { email: searchRegex(q) }, { phone: searchRegex(q) }];
  }
  if (role) filter.role = role;
  if (status) filter.status = status;

  const users = await User.find(filter).select(publicFields).sort({ createdAt: -1 }).limit(200).lean();
  sendData(response, users);
});

userAdminRouter.patch(
  '/:id/status',
  validateRequest(idParamsSchema, 'params'),
  validateRequest(userStatusUpdateSchema),
  async (request, response) => {
    const target = await User.findById(String(request.params.id)).select(publicFields);
    if (!target) {
      notFound(response, 'User');
      return;
    }
    if (target.id === request.authUser?.id) {
      response.status(400).json({
        status: 'error',
        error: { code: 'CANNOT_MODIFY_SELF', message: 'You cannot change your own account status' },
      });
      return;
    }
    if (target.role === 'SUPER_ADMIN' && request.authUser?.role !== 'SUPER_ADMIN') {
      response.status(403).json({
        status: 'error',
        error: { code: 'FORBIDDEN', message: 'Only a Super Admin can modify a Super Admin account' },
      });
      return;
    }

    target.status = request.body.status;
    await target.save();
    await User.updateOne({ _id: target.id }, { $inc: { tokenVersion: 1 } });
    await recordAudit(
      request,
      'STATUS_CHANGE',
      'user',
      target.id,
      `Changed account status for ${target.email} to ${target.status}`,
    );
    sendData(response, target);
  },
);

userAdminRouter.patch(
  '/:id/role',
  validateRequest(idParamsSchema, 'params'),
  validateRequest(userRoleUpdateSchema),
  async (request, response) => {
    if (request.authUser?.role !== 'SUPER_ADMIN') {
      response.status(403).json({
        status: 'error',
        error: { code: 'FORBIDDEN', message: 'Only a Super Admin can change account roles' },
      });
      return;
    }

    const target = await User.findById(String(request.params.id)).select(publicFields);
    if (!target) {
      notFound(response, 'User');
      return;
    }
    if (target.id === request.authUser.id) {
      response.status(400).json({
        status: 'error',
        error: { code: 'CANNOT_MODIFY_SELF', message: 'You cannot change your own role' },
      });
      return;
    }
    if (target.role === 'SUPER_ADMIN' && request.body.role !== 'SUPER_ADMIN') {
      const superAdmins = await User.countDocuments({ role: 'SUPER_ADMIN' });
      if (superAdmins <= 1) {
        response.status(409).json({
          status: 'error',
          error: { code: 'LAST_SUPER_ADMIN', message: 'The last Super Admin cannot be demoted' },
        });
        return;
      }
    }

    const previousRole = target.role;
    target.role = request.body.role;
    await target.save();
    await User.updateOne({ _id: target.id }, { $inc: { tokenVersion: 1 } });
    await recordAudit(
      request,
      'ROLE_CHANGE',
      'user',
      target.id,
      `Changed role for ${target.email} from ${previousRole} to ${target.role}`,
    );
    sendData(response, target);
  },
);
