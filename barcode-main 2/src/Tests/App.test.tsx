// src/Tests/App.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { vi, test, expect } from "vitest";

// ✅ Mock child components so we can trigger handlers
vi.mock("../components/BarcodeScanner", () => ({
  default: ({ onClose, onScan }: { onClose: () => void; onScan: (r: string[]) => void }) => (
    <div data-testid="mock-barcode-scanner">
      <button onClick={onClose}>Close Scanner</button>
      <button onClick={() => onScan(["111", "222"])}>Mock Scan</button>
    </div>
  ),
}));

vi.mock("../components/ScanResult", () => ({
  default: ({
    results,
    onClose,
    onScanAgain,
  }: {
    results: string[];
    onClose: () => void;
    onScanAgain: () => void;
  }) => (
    <div data-testid="mock-scan-result">
      <div>Results: {results.join(",")}</div>
      <button onClick={onClose}>Close Result</button>
      <button onClick={onScanAgain}>Scan Again</button>
    </div>
  ),
}));

import App from "../App";

test("renders hero section texts", () => {
  render(<App />);
  expect(screen.getByText(/Instantly/i)).toBeInTheDocument();
  expect(
    screen.getByText(/Powerful barcode scanning directly/i)
  ).toBeInTheDocument();
});

test("opens scanner when Hero Start Scanning button is clicked", () => {
  render(<App />);
  const heroButton = screen.getByRole("button", { name: /^Start Scanning$/i });
  fireEvent.click(heroButton);
  expect(screen.getByTestId("mock-barcode-scanner")).toBeInTheDocument();
});

test("renders features section texts", () => {
  render(<App />);
  expect(screen.getByText(/Lightning Fast/i)).toBeInTheDocument();
  expect(screen.getByText(/Secure & Private/i)).toBeInTheDocument();
  expect(screen.getByText(/Multi-Scan Support/i)).toBeInTheDocument();
});

test("opens scanner when CTA Start Scanning Now button is clicked", () => {
  render(<App />);
  expect(screen.getByText(/Ready to Start Scanning/i)).toBeInTheDocument();

  const ctaButton = screen.getByRole("button", { name: /Start Scanning Now/i });
  fireEvent.click(ctaButton);

  expect(screen.getByTestId("mock-barcode-scanner")).toBeInTheDocument();
});

test("renders footer with ScanCode brand", () => {
  render(<App />);
  expect(screen.getByText(/© 2025 ScanCode/i)).toBeInTheDocument();
});

// ✅ NEW TESTS TO INCREASE COVERAGE

test("closes scanner via BarcodeScanner onClose", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /^Start Scanning$/i }));
  expect(screen.getByTestId("mock-barcode-scanner")).toBeInTheDocument();

  fireEvent.click(screen.getByText("Close Scanner"));
  expect(screen.queryByTestId("mock-barcode-scanner")).not.toBeInTheDocument();
});

test("handles scanning and shows ScanResult", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /^Start Scanning$/i }));

  fireEvent.click(screen.getByText("Mock Scan"));
  expect(screen.getByTestId("mock-scan-result")).toBeInTheDocument();
  expect(screen.getByText(/Results: 111,222/i)).toBeInTheDocument();
});

test("closes scan result", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /^Start Scanning$/i }));
  fireEvent.click(screen.getByText("Mock Scan"));

  fireEvent.click(screen.getByText("Close Result"));
  expect(screen.queryByTestId("mock-scan-result")).not.toBeInTheDocument();
});

test("scan again resets results and reopens scanner", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /^Start Scanning$/i }));
  fireEvent.click(screen.getByText("Mock Scan"));

  fireEvent.click(screen.getByText("Scan Again"));
  expect(screen.getByTestId("mock-barcode-scanner")).toBeInTheDocument();
  expect(screen.queryByTestId("mock-scan-result")).not.toBeInTheDocument();
});
