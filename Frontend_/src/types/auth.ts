export type LoginData = {
  email: string;
  password: string;
};

export type RegisterData = {
  username: string;
  email: string;
  password: string;
};

export type LoginResponse = {
  userId: number;
  token: string;
  isAdmin: boolean;
  message: string;
};
