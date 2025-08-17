// src/Tests/BarcodeScanner.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { test, expect, vi, beforeEach } from "vitest";
import BarcodeScanner from "../components/BarcodeScanner";

// Mock MediaStream
const mockStream = {
  getTracks: vi.fn(() => [{ stop: vi.fn() }]),
};

beforeEach(() => {
  vi.resetAllMocks();
  (navigator.mediaDevices as any) = {
    getUserMedia: vi.fn().mockResolvedValue(mockStream),
  };
});

// Mock ZXing
vi.mock("@zxing/library", () => {
  return {
    BrowserMultiFormatReader: vi.fn().mockImplementation(() => ({
      decodeFromVideoDevice: vi.fn(),
      reset: vi.fn(),
    })),
  };
});

test("renders scanner header and triggers onClose", () => {
  const onClose = vi.fn();
  render(<BarcodeScanner onClose={onClose} onScan={vi.fn()} />);

  expect(screen.getByText(/Scan Barcode/i)).toBeInTheDocument();

  // close button (X icon)
  const closeBtn = screen.getAllByRole("button")[1];
  fireEvent.click(closeBtn);

  expect(onClose).toHaveBeenCalled();
});

test("shows debug info when settings clicked", async () => {
  render(<BarcodeScanner onClose={vi.fn()} onScan={vi.fn()} />);

  const settingsBtn = screen.getAllByRole("button")[0]; // first button is Settings
  fireEvent.click(settingsBtn);

  expect(await screen.findByText(/Initializing/i)).toBeInTheDocument();
});

test("shows error screen if camera init fails", async () => {
  (navigator.mediaDevices as any).getUserMedia.mockRejectedValueOnce(
    new Error("denied")
  );

  render(<BarcodeScanner onClose={vi.fn()} onScan={vi.fn()} />);

  expect(await screen.findByText(/Camera Error/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Retry/i })).toBeInTheDocument();
});
