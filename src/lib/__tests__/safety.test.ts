import { describe, expect, it } from "vitest";
import { OFFER_TEXT_MAX, OfferInput, breachCount, checkLink, generatePassword, scanOffer, scorePassword } from "../safety";

describe("fake job offer checker", () => {
  it("rates an offer that asks for a fee as high risk", () => {
    const r = scanOffer("Congratulations! You are selected for a data entry job. Pay Rs 1500 registration fee to confirm your seat today.");
    expect(r.level).toBe("high");
    expect(r.flags.map((f) => f.id)).toContain("payment");
  });
  it("rates an offer that asks for an OTP as high risk", () => {
    expect(scanOffer("Please share the OTP sent to your phone to complete onboarding.").level).toBe("high");
  });
  it("finds nothing in an ordinary interview invitation", () => {
    const r = scanOffer("Hello Priya, thank you for applying to the analyst role. Your interview is on Tuesday at 11 am at our Chennai office. Regards, HR team");
    expect(r).toEqual({ level: "none", flags: [] });
  });
  it("caps the message length", () => {
    expect(OfferInput.safeParse({ text: "a".repeat(OFFER_TEXT_MAX + 1) }).success).toBe(false);
  });
});

describe("link checker", () => {
  it("flags a brand name on someone else's site", () => {
    const r = checkLink("https://linkedin.com.jobs-verify.xyz/login");
    expect(r.valid && r.level).toBe("high");
    expect(r.valid && r.flags.map((f) => f.id)).toContain("brand");
  });
  it("flags the @ trick and bare number addresses", () => {
    const at = checkLink("https://google.com@evil.example.com/");
    expect(at.valid && at.flags.map((f) => f.id)).toContain("at-sign");
    const ip = checkLink("http://192.168.4.20/offer");
    expect(ip.valid && ip.level).toBe("high");
  });
  it("finds nothing in official addresses", () => {
    for (const link of ["https://www.linkedin.com/jobs", "mentorwiseai.store/free", "https://careers.google.com"]) {
      const r = checkLink(link);
      expect(r.valid && r.flags).toEqual([]);
    }
  });
  it("rejects text that is not a link", () => {
    expect(checkLink("hello there").valid).toBe(false);
  });
});

describe("password checker", () => {
  it("rates common and short passwords as very weak", () => {
    expect(scorePassword("password1").score).toBe(0);
    expect(scorePassword("Welcome@123").score).toBe(0);
    expect(scorePassword("abc").score).toBe(0);
  });
  it("rates a long random password as very strong", () => {
    expect(scorePassword("tV7#qLm2&xZp9RwK4!").score).toBe(4);
  });
  it("reads a leak count from a range response", () => {
    const body = "0018A45C4D1DEF81644B54AB7F969B88D65:3\r\n1E4C9B93F3F0682250B6CF8331B7EE68FD8:52256179\r\n";
    expect(breachCount(body, "1e4c9b93f3f0682250b6cf8331b7ee68fd8")).toBe(52256179);
    expect(breachCount(body, "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF")).toBe(0);
  });
  it("generates passwords of the requested length, never shorter than 12", () => {
    expect(generatePassword(20)).toHaveLength(20);
    expect(generatePassword(4)).toHaveLength(12);
    expect(generatePassword(16)).not.toBe(generatePassword(16));
  });
});
