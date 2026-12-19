import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderApp } from "./test/renderApp";

describe("App", () => {
  it("QUESTLOG と書かれた Window を描画する", async () => {
    const { container } = await renderApp();
    expect(screen.getByText("QUESTLOG")).toBeInTheDocument();
    // materia-ui の Window は mako-window クラスを持つ
    expect(container.querySelector('[class*="window"]')).not.toBeNull();
  });
});
