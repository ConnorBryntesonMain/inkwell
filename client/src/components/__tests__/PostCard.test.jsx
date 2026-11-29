// client/src/components/__tests__/PostCard.test.jsx

import { render, screen } from "@testing-library/react";
import { test, expect } from "vitest";
import { PostCard } from "../PostCard";

test("shows the author's name and the publish date", () => {
  const publishedAt = "2026-11-20T15:00:00.000Z";
  const { container } = render(
    <PostCard
      post={{ id: "1", title: "Hi", body: "Body", publishedAt, author: { displayName: "Alice" } }}
    />
  );

  expect(screen.getByText(/By Alice/)).toBeInTheDocument();
  const time = container.querySelector("time");
  expect(time).toHaveAttribute("dateTime", publishedAt);
  expect(time).toHaveTextContent(new Date(publishedAt).toLocaleDateString());
});
