import { render, screen } from "@testing-library/react";
import App from "./App";

jest.mock("axios", () => {
  const mockClient = {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  };

  return {
    __esModule: true,
    default: {
      ...mockClient,
      create: jest.fn(() => mockClient),
    },
    ...mockClient,
    create: jest.fn(() => mockClient),
  };
});

test("renders sign in button on login route", () => {
  render(<App />);
  const signInButton = screen.getByRole("button", { name: /sign in/i });
  expect(signInButton).toBeInTheDocument();
});
