import { describe, expect, it } from "vitest";
import {
  buildCreateCustomerAssistantContent,
  newCustomerDraftHasEnteredData,
  parseCreateCustomerPrompt,
} from "./newCustomerFormData";

describe("parseCreateCustomerPrompt", () => {
  it("parses name and delivery address", () => {
    const draft = parseCreateCustomerPrompt(
      "Create a customers called John Smith. His delivery address is 123 Newbury Road, South Shields, NE33 6DE",
    );
    expect(draft?.firstName).toBe("John");
    expect(draft?.lastName).toBe("Smith");
    expect(draft?.address.line1).toBe("123 Newbury Road");
    expect(draft?.address.city).toBe("South Shields");
    expect(draft?.address.postcode).toBe("NE33 6DE");
    expect(draft?.addressDisplayLines).toContain("123 Newbury Road");
  });

  it("parses email and phone without address", () => {
    const draft = parseCreateCustomerPrompt(
      "Create a customer named Kyle Mayne, email kyle@roseandrye.co.uk, phone +44 7700 900123",
    );
    expect(draft?.firstName).toBe("Kyle");
    expect(draft?.lastName).toBe("Mayne");
    expect(draft?.email).toBe("kyle@roseandrye.co.uk");
    expect(draft?.phoneCountry).toBe("GB");
    expect(draft?.phoneNumber).toBe("7700900123");
    expect(draft?.addressDisplayLines).toEqual([]);
  });

  it("opens a blank draft for create customer with no details", () => {
    const draft = parseCreateCustomerPrompt("Create a customer");
    expect(draft?.firstName).toBe("");
    expect(draft?.email).toBe("");
    expect(draft?.addressDisplayLines).toEqual([]);
    expect(newCustomerDraftHasEnteredData(draft!)).toBe(false);
  });

  it("parses a name without called/named and capitalises it", () => {
    const draft = parseCreateCustomerPrompt("Create customer john smith");
    expect(draft?.firstName).toBe("John");
    expect(draft?.lastName).toBe("Smith");
  });

  it("does not read a following keyword as the surname", () => {
    const draft = parseCreateCustomerPrompt("Create customer Priya with email priya@example.co.uk");
    expect(draft?.firstName).toBe("Priya");
    expect(draft?.lastName).toBe("");
  });
});

describe("newCustomerDraftHasEnteredData", () => {
  it("is false for an empty draft", () => {
    const draft = parseCreateCustomerPrompt("Create a customer");
    expect(draft).not.toBeNull();
    expect(newCustomerDraftHasEnteredData(draft!)).toBe(false);
  });

  it("is true when any contact or address field is filled", () => {
    const withName = parseCreateCustomerPrompt("Create a customer called Kyle Mayne");
    expect(newCustomerDraftHasEnteredData(withName!)).toBe(true);
  });
});

describe("buildCreateCustomerAssistantContent", () => {
  it("mentions delivery address only when one was provided", () => {
    const withAddress = parseCreateCustomerPrompt(
      "Create a customer called John Smith. His delivery address is 123 Newbury Road, South Shields, NE33 6DE",
    );
    const withoutAddress = parseCreateCustomerPrompt("Create a customer called Kyle Mayne");

    expect(buildCreateCustomerAssistantContent(withAddress!)).toContain("delivery address");
    expect(buildCreateCustomerAssistantContent(withoutAddress!)).not.toContain("delivery address");
    expect(buildCreateCustomerAssistantContent(withoutAddress!)).toContain("Kyle Mayne");
  });
});
