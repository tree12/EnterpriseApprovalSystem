// Mirrors Application/Auth/Commands/Login/LoginCommand.cs
// and Application/Employees/Queries/GetCurrentUser/CurrentUserDto.
export interface LoginCommand {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  userId: number;
  fullName: string;
  email: string;
  roles: string[];
  permissions: string[];
}

export interface CurrentUser {
  id: number;
  email: string;
  fullName: string;
  departmentName: string;
  roles: string[];
  permissions: string[];
}
