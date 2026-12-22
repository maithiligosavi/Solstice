import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Loader2, ShieldCheck, UserPlus, UserCog, X } from 'lucide-react';
import {
  ApiError,
  createAdminUser,
  updateAdminUser,
  type AdminUser,
} from '@/lib/api';
import { EASE } from '@/utils/motion';

interface UserFormModalProps {
  open: boolean;
  editingUser: AdminUser | null;
  currentAdminId?: number;
  onClose: () => void;
  onSaved: (user: AdminUser, mode: 'create' | 'edit') => void;
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^[+\d][\d\s().-]{5,24}$/;

const inputClass = (hasError: boolean) =>
  `w-full rounded-xl border bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 outline-none transition-all focus:border-tan focus:bg-white focus:ring-4 focus:ring-tan/15 ${
    hasError ? 'border-red-400' : 'border-black/10'
  }`;

export default function UserFormModal({
  open,
  editingUser,
  currentAdminId,
  onClose,
  onSaved,
}: UserFormModalProps) {
  const reduce = useReducedMotion();
  const isEdit = Boolean(editingUser);
  const isSelf = Boolean(
    editingUser && currentAdminId && editingUser.id === currentAdminId
  );

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'customer' | 'admin'>('customer');
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingUser) {
      setFullName(editingUser.full_name);
      setEmail(editingUser.email);
      setPhone(editingUser.phone);
      setPassword('');
      setRole(editingUser.role);
      setIsActive(editingUser.is_active);
    } else {
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setRole('customer');
      setIsActive(true);
    }
    setErrors({});
    setServerError(null);
  }, [open, editingUser]);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = 'Full name must be at least 2 characters.';
    }
    if (!email.trim() || !EMAIL_RE.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!phone.trim() || !PHONE_RE.test(phone.trim())) {
      next.phone = 'Please enter a valid phone number.';
    }
    if (!isEdit) {
      if (!password || password.length < 8) {
        next.password = 'Password must be at least 8 characters.';
      }
    } else if (password && password.length < 8) {
      next.password = 'New password must be at least 8 characters.';
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setServerError(null);

    try {
      if (isEdit && editingUser) {
        const res = await updateAdminUser(editingUser.id, {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          role,
          isActive,
          ...(password ? { password } : {}),
        });
        onSaved(res.user, 'edit');
      } else {
        const res = await createAdminUser({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          role,
          isActive,
        });
        onSaved(res.user, 'create');
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        if (err.errors) {
          setErrors(err.errors);
        }
      } else {
        setServerError('Unable to save user. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isEdit ? 'Edit user' : 'Add new user'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/45 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: reduce ? 1 : 0.96, y: reduce ? 0 : 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.96, y: reduce ? 0 : 8 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-black/5 bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-black/5 px-6 py-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-tan-light">
                  {isEdit ? (
                    <UserCog className="h-5 w-5" strokeWidth={1.9} />
                  ) : (
                    <UserPlus className="h-5 w-5" strokeWidth={1.9} />
                  )}
                </span>
                <div>
                  <p className="eyebrow">
                    {isEdit ? `Editing User #${editingUser?.id}` : 'User Management'}
                  </p>
                  <h2 className="mt-0.5 font-display text-xl font-bold text-ink">
                    {isEdit ? 'Edit User Account' : 'Add New User'}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 text-ink-muted transition-colors hover:bg-cream hover:text-ink"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-4 p-6">
              <div>
                <label
                  htmlFor="admin-user-name"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft"
                >
                  Full Name
                </label>
                <input
                  id="admin-user-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName)
                      setErrors((p) => ({ ...p, fullName: '' }));
                  }}
                  placeholder="e.g. Aarav Sharma"
                  className={inputClass(Boolean(errors.fullName))}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-red-500">{errors.fullName}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="admin-user-email"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft"
                  >
                    Email Address
                  </label>
                  <input
                    id="admin-user-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                    }}
                    placeholder="user@example.com"
                    className={inputClass(Boolean(errors.email))}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-500">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="admin-user-phone"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft"
                  >
                    Phone Number
                  </label>
                  <input
                    id="admin-user-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
                    }}
                    placeholder="+91 98765 43210"
                    className={inputClass(Boolean(errors.phone))}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-500">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-user-password"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft"
                >
                  {isEdit ? 'New Password (Optional)' : 'Password'}
                </label>
                <input
                  id="admin-user-password"
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password)
                      setErrors((p) => ({ ...p, password: '' }));
                  }}
                  placeholder={
                    isEdit
                      ? 'Leave blank to keep current password'
                      : 'Minimum 8 characters'
                  }
                  className={inputClass(Boolean(errors.password))}
                />
                {errors.password && (
                  <p className="mt-1 text-xs text-red-500">{errors.password}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="admin-user-role"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft"
                  >
                    Assigned Role
                  </label>
                  <select
                    id="admin-user-role"
                    value={role}
                    disabled={isSelf}
                    onChange={(e) =>
                      setRole(e.target.value as 'customer' | 'admin')
                    }
                    className={`${inputClass(Boolean(errors.role))} disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                  </select>
                  {isSelf && (
                    <p className="mt-1 text-[11px] text-ink-muted">
                      You cannot change your own role.
                    </p>
                  )}
                  {errors.role && (
                    <p className="mt-1 text-xs text-red-500">{errors.role}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="admin-user-status"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft"
                  >
                    Account Status
                  </label>
                  <select
                    id="admin-user-status"
                    value={isActive ? 'active' : 'inactive'}
                    disabled={isSelf}
                    onChange={(e) => setIsActive(e.target.value === 'active')}
                    className={`${inputClass(false)} disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive (Deactivated)</option>
                  </select>
                  {isSelf && (
                    <p className="mt-1 text-[11px] text-ink-muted">
                      You cannot deactivate your own account.
                    </p>
                  )}
                </div>
              </div>

              {role === 'admin' && (
                <div className="flex items-start gap-2.5 rounded-xl border border-tan/30 bg-tan/10 px-3.5 py-2.5 text-xs text-ink-soft">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-tan-dark"
                    strokeWidth={2}
                  />
                  <span>
                    Admin accounts have full access to the Admin Dashboard and
                    user management operations.
                  </span>
                </div>
              )}

              {serverError && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600"
                >
                  {serverError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-black/5 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-black/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:bg-cream"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-cream transition-colors hover:bg-tan disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  {isEdit ? 'Save Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
