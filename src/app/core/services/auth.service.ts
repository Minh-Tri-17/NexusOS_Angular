import { computed, inject, Injectable, signal } from '@angular/core';
import { AuthApiService } from '../../features/auth/data-access/auth-api.service';
import { Gender } from '../constants/app.enum';
import { JwtUserPayload } from '../models/jwt-payload.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly authApi = inject(AuthApiService);

  //#region //@ STATE

  private readonly TOKEN_KEY = 'auth_token';
  private readonly PERMISSIONS_KEY = 'user_permissions';
  private readonly ROLE_NAME_KEY = 'user_role_name';
  readonly currentUser = signal<JwtUserPayload | null>(this.getUserFromToken());
  readonly userPermissions = signal<string[]>(this.getPermissionsFromStorage());
  readonly avatarUrl = computed(() => {
    const user = this.currentUser();
    if (user?.avatar) return user.avatar;

    return user?.gender === Gender.Male
      ? '/images/avatar-male.jpg'
      : '/images/avatar-female.jpg';
  });

  //#endregion

  constructor() {
    const user = this.currentUser();
    if (user && !this.isTokenExpired()) {
      this.loadMyAccess(false);
    }
  }

  //#region //@ HELPERS

  private getPermissionsFromStorage(): string[] {
    try {
      const raw = localStorage.getItem(this.PERMISSIONS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private getRoleNameFromStorage(): string | null {
    try {
      const roleName = localStorage.getItem(this.ROLE_NAME_KEY);
      return roleName && roleName.trim() ? roleName.trim() : null;
    } catch {
      return null;
    }
  }

  private extractRoleIds(payload: any): string[] {
    const roleClaim =
      payload['role'] ||
      payload['roles'] ||
      payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

    if (!roleClaim) return [];
    if (Array.isArray(roleClaim)) return roleClaim.map((r) => String(r).trim()).filter(Boolean);

    return [String(roleClaim).trim()].filter(Boolean);
  }

  private decodeToken(token: string): any {
    try {
      //* Token JWT gồm 3 phần: Header.Payload.Signature
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');

      //* decodeURIComponent + atob giúp hiển thị đúng ký tự tiếng Việt có dấu
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join(''),
      );

      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  }

  private parseUser(token: string): JwtUserPayload | null {
    const payload = this.decodeToken(token);
    if (!payload) return null;

    //* Xử lý claim Role (Backend có thể lưu nhiều RoleId dạng GUID trong claim Role)
    const roleIds = this.extractRoleIds(payload);
    const rawAvatar = payload['Avatar'] ?? payload['avatar'];
    const avatar = typeof rawAvatar === 'string' && rawAvatar.trim() ? rawAvatar.trim() : null;
    const rawGender =
      payload['gender'] ??
      payload['Gender'] ??
      payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/gender'];
    const gender = typeof rawGender === 'string' && rawGender.trim() ? rawGender.trim() : null;

    return {
      userId: payload['UserID'] || '',
      ownerId: payload['OwnerID'] || null,
      username:
        payload['unique_name'] ||
        payload['name'] ||
        payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ||
        '',
      fullName:
        payload['given_name'] ||
        payload['givenname'] ||
        payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname'] ||
        'User',
      roleId: roleIds[0] || null,
      roleIds: roleIds,
      roleName: this.getRoleNameFromStorage(),
      avatar,
      gender,
      exp: payload['exp'],
    };
  }

  private getUserFromToken(): JwtUserPayload | null {
    const token = this.getToken();
    if (!token) return null;

    return this.parseUser(token);
  }

  //#endregion

  //#region //@ METHODS

  async loadMyAccess(clearOnFail = false): Promise<string[]> {
    try {
      const res = await this.authApi.getMyAccess();
      if (res?.isSuccess && res.result) {
        const { roleName, permissions } = res.result;

        const normalizedRoleName = roleName?.trim() || null;
        if (normalizedRoleName) {
          localStorage.setItem(this.ROLE_NAME_KEY, normalizedRoleName);
        } else {
          localStorage.removeItem(this.ROLE_NAME_KEY);
        }

        this.currentUser.update((current) =>
          current ? { ...current, roleName: normalizedRoleName } : null,
        );

        const permissionList = permissions || [];
        this.userPermissions.set(permissionList);
        localStorage.setItem(this.PERMISSIONS_KEY, JSON.stringify(permissionList));
        return permissionList;
      }
    } catch {}

    if (clearOnFail) {
      this.userPermissions.set([]);
      localStorage.removeItem(this.PERMISSIONS_KEY);
      localStorage.removeItem(this.ROLE_NAME_KEY);
      return [];
    }

    return this.userPermissions();
  }

  async setToken(token: string) {
    localStorage.setItem(this.TOKEN_KEY, token);
    const user = this.parseUser(token);

    if (user) {
      this.currentUser.set(user);
      await this.loadMyAccess(true);
    }
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  hasPermission(permission: string): boolean {
    if (!permission) return true;
    return this.userPermissions().includes(permission);
  }

  hasAnyPermission(permissions: string[]): boolean {
    if (!permissions || permissions.length === 0) return true;

    const current = this.userPermissions();
    return permissions.some((p) => current.includes(p));
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;

    return !this.isTokenExpired();
  }

  isTokenExpired(): boolean {
    const user = this.currentUser();
    if (!user?.exp) return false;

    return user.exp * 1000 < Date.now();
  }

  setRoleName(roleName: string) {
    const normalized = roleName?.trim() || '';
    if (normalized) {
      localStorage.setItem(this.ROLE_NAME_KEY, normalized);
    } else {
      localStorage.removeItem(this.ROLE_NAME_KEY);
    }
    this.currentUser.update((user) => (user ? { ...user, roleName: normalized || null } : null));
  }

  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.PERMISSIONS_KEY);
    localStorage.removeItem(this.ROLE_NAME_KEY);

    this.currentUser.set(null);
    this.userPermissions.set([]);
  }

  //#endregion
}
