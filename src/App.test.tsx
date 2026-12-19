import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("QUESTLOG と書かれた Window を描画する", () => {
    const { container } = render(<App />);
    expect(screen.getByText("QUESTLOG")).toBeInTheDocument();
    // materia-ui の Window は mako-window クラスを持つ
    expect(container.querySelector('[class*="window"]')).not.toBeNull();
  });
});
