// server/src/services/__tests__/auth.service.test.js
//
// Section 4.6: AuthService is tested in isolation using hand-written
// test doubles for its dependencies, not the real database or a real
// TokenService — this test verifies ONLY AuthService's own logic.

import { jest } from "@jest/globals";
import bcrypt from "bcrypt";

const mockUserRepository = {
  findByEmail: jest.fn(),
  create: jest.fn(),
};

const mockTokenService = {
  issueTokens: jest.fn(() => ({ accessToken: "fake-access", refreshToken: "fake-refresh" })),
};

jest.unstable_mockModule("../../repositories/user.repository.js", () => ({
  UserRepository: mockUserRepository,
}));
jest.unstable_mockModule("../token.service.js", () => ({
  TokenService: mockTokenService,
}));

const { AuthService, EmailAlreadyRegisteredError, WeakPasswordError, InvalidCredentialsError, ValidationError } =
  await import("../auth.service.js");

beforeEach(() => {
  jest.clearAllMocks();
});

// server/src/services/__tests__/auth.service.test.js (continued)

describe("AuthService.register", () => {
  test("creates a user and issues tokens for valid input (row 1)", async () => {
    mockUserRepository.findByEmail.mockResolvedValue(null);
    mockUserRepository.create.mockResolvedValue({ id: "u1", email: "a@x.com" });

    const result = await AuthService.register({
      email: "a@x.com",
      displayName: "Alice",
      password: "correcthorse",
    });

    expect(result.user.id).toBe("u1");
    expect(result.accessToken).toBe("fake-access");
  });

  test("rejects an already-registered email (row 2)", async () => {
    mockUserRepository.findByEmail.mockResolvedValue({ id: "existing" });

    await expect(
      AuthService.register({ email: "a@x.com", displayName: "Alice", password: "correcthorse" })
    ).rejects.toBeInstanceOf(EmailAlreadyRegisteredError);
  });

  test("rejects a 7-character password (row 3, boundary)", async () => {
    mockUserRepository.findByEmail.mockResolvedValue(null);

    await expect(
      AuthService.register({ email: "a@x.com", displayName: "Alice", password: "1234567" })
    ).rejects.toBeInstanceOf(WeakPasswordError);
  });

  test("accepts an 8-character password (row 4, boundary)", async () => {
    mockUserRepository.findByEmail.mockResolvedValue(null);
    mockUserRepository.create.mockResolvedValue({ id: "u1" });

    await expect(
      AuthService.register({ email: "a@x.com", displayName: "Alice", password: "12345678" })
    ).resolves.toBeDefined();
  });

  test("rejects a missing email (row 5, white-box branch)", async () => {
    await expect(
      AuthService.register({ email: "", displayName: "Alice", password: "correcthorse" })
    ).rejects.toBeInstanceOf(ValidationError);
  });

  test("converts a repository failure into EmailAlreadyRegisteredError, not a leaked error (row 6, white-box branch)", async () => {
    mockUserRepository.findByEmail.mockResolvedValue(null);
    mockUserRepository.create.mockRejectedValue(new Error("unique constraint violated"));

    await expect(
      AuthService.register({ email: "a@x.com", displayName: "Alice", password: "correcthorse" })
    ).rejects.toBeInstanceOf(EmailAlreadyRegisteredError);
  });

  test("returns only the public user fields, never passwordHash or email", async () => {
    mockUserRepository.findByEmail.mockResolvedValue(null);
    mockUserRepository.create.mockResolvedValue({
      id: "u1", email: "a@x.com", displayName: "Alice", passwordHash: "secret-hash",
    });

    const result = await AuthService.register({
      email: "a@x.com", displayName: "Alice", password: "correcthorse",
    });

    expect(result.user).toEqual({ id: "u1", displayName: "Alice" });
  });
});

describe("AuthService.login", () => {
  const storedUser = async () => ({
    id: "u1",
    email: "a@x.com",
    displayName: "Alice",
    passwordHash: await bcrypt.hash("correcthorse", 4),
  });

  test("rejects a wrong password with InvalidCredentialsError (and logs it without crashing)", async () => {
    mockUserRepository.findByEmail.mockResolvedValue(await storedUser());

    await expect(
      AuthService.login({ email: "a@x.com", password: "wrongpassword" })
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  test("rejects an unknown email with InvalidCredentialsError", async () => {
    mockUserRepository.findByEmail.mockResolvedValue(null);

    await expect(
      AuthService.login({ email: "nobody@x.com", password: "correcthorse" })
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  test("returns only the public user fields on success", async () => {
    mockUserRepository.findByEmail.mockResolvedValue(await storedUser());

    const result = await AuthService.login({ email: "a@x.com", password: "correcthorse" });

    expect(result.user).toEqual({ id: "u1", displayName: "Alice" });
    expect(result.accessToken).toBe("fake-access");
  });
});
