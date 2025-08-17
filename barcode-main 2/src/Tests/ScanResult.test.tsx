// src/Tests/ScanResult.test.tsx
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { test, expect, vi, beforeEach } from "vitest";
import ScanResult from "../components/ScanResult";

const mockClipboard = {
  writeText: vi.fn(),
};

beforeEach(() => {
  // @ts-ignore
  global.navigator.clipboard = mockClipboard;
  vi.clearAllMocks();
});

test("renders single scanned result and copies value", async () => {
  const mockClose = vi.fn();
  const mockScanAgain = vi.fn();

  render(
    <ScanResult results={["1234567890"]} onClose={mockClose} onScanAgain={mockScanAgain} />
  );

  expect(screen.getByText(/Barcode Scanned!/i)).toBeInTheDocument();
  expect(screen.getByText("1234567890")).toBeInTheDocument();

  // click copy
  fireEvent.click(screen.getByTitle(/copy to clipboard/i));
  await waitFor(() => {
    expect(mockClipboard.writeText).toHaveBeenCalledWith("1234567890");
  });
});

test("renders multiple results and copies all", async () => {
  const mockClose = vi.fn();
  const mockScanAgain = vi.fn();

  render(
    <ScanResult
      results={["111", "222"]}
      onClose={mockClose}
      onScanAgain={mockScanAgain}
    />
  );

  expect(screen.getByText(/2 Barcodes Scanned!/i)).toBeInTheDocument();
  expect(screen.getByText("111")).toBeInTheDocument();
  expect(screen.getByText("222")).toBeInTheDocument();

  // copy all
  fireEvent.click(screen.getByTitle(/copy all to clipboard/i));
  await waitFor(() => {
    expect(mockClipboard.writeText).toHaveBeenCalledWith("Barcode 1: 111\nBarcode 2: 222");
  });

  // copy single from list
  const buttons = screen.getAllByTitle(/copy to clipboard/i);
  fireEvent.click(buttons[0]);
  await waitFor(() => {
    expect(mockClipboard.writeText).toHaveBeenCalledWith("111");
  });
});

test("calls onClose and onScanAgain", () => {
  const mockClose = vi.fn();
  const mockScanAgain = vi.fn();

  render(
    <ScanResult results={["555"]} onClose={mockClose} onScanAgain={mockScanAgain} />
  );

  fireEvent.click(screen.getByRole("button", { name: /scan again/i }));
  expect(mockScanAgain).toHaveBeenCalledTimes(1);

  fireEvent.click(screen.getByRole("button", { name: /close/i }));
  expect(mockClose).toHaveBeenCalledTimes(1);
});

test("handles clipboard failure gracefully", async () => {
  const mockClose = vi.fn();
  const mockScanAgain = vi.fn();
  mockClipboard.writeText.mockRejectedValueOnce(new Error("fail"));

  render(
    <ScanResult results={["999"]} onClose={mockClose} onScanAgain={mockScanAgain} />
  );

  fireEvent.click(screen.getByTitle(/copy to clipboard/i));

  await waitFor(() => {
    expect(mockClipboard.writeText).toHaveBeenCalledWith("999");
  });
});
