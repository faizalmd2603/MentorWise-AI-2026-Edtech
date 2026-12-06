import { describe, expect, it } from "vitest";
import { announcementImagePaths } from "../announcement-images";

describe("announcement image cleanup", () => {
  it("finds each stored image once so it can be removed with its announcement", () => {
    const html =
      '<p>Hi</p><img src="https://x.supabase.co/storage/v1/object/sign/announcement-images/u1/1-a%20b.png?token=abc&amp;t=1">' +
      '<img src="https://x.supabase.co/storage/v1/object/sign/announcement-images/u1/1-a%20b.png?token=zzz">' +
      '<img src="https://x.supabase.co/storage/v1/object/sign/announcement-images/u2/2-c.jpg?token=d">';
    expect(announcementImagePaths(html)).toEqual(["u1/1-a b.png", "u2/2-c.jpg"]);
  });
  it("ignores other images and unsafe paths", () => {
    expect(announcementImagePaths('<img src="https://example.com/a.png">')).toEqual([]);
    expect(
      announcementImagePaths('<img src="/storage/v1/object/sign/announcement-images/..%2Fother/x.png?token=a">'),
    ).toEqual([]);
    expect(announcementImagePaths(null)).toEqual([]);
  });
});
