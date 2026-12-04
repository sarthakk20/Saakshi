
export type AuthUser = {
  userId: string;
  email: string;
};

export type ApiSuccess<T> = {
  ok: true;
  data: T;
};

export type ApiError = {
  ok: false;
  error: {
    message: string;
    code: string;
  };
};
