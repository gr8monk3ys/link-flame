"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface GiftOptionsData {
  isGift: boolean;
  giftMessage: string;
  giftRecipientName: string;
  giftRecipientEmail: string;
  hidePrice: boolean;
}

interface GiftOptionsProps {
  value: GiftOptionsData;
  onChange: (data: GiftOptionsData) => void;
  disabled?: boolean;
  className?: string;
}

const MAX_MESSAGE_LENGTH = 500;

export function GiftOptions({
  value,
  onChange,
  disabled = false,
  className,
}: GiftOptionsProps) {
  const handleIsGiftChange = (checked: boolean) => {
    onChange({
      ...value,
      isGift: checked,
      // Reset gift options if unchecking
      ...(checked
        ? {}
        : {
            giftMessage: "",
            giftRecipientName: "",
            giftRecipientEmail: "",
            hidePrice: false,
          }),
    });
  };

  const handleFieldChange = (
    field: keyof Omit<GiftOptionsData, "isGift">,
    fieldValue: string | boolean
  ) => {
    onChange({
      ...value,
      [field]: fieldValue,
    });
  };

  return (
    <div className={className}>
      <div className="flex items-center gap-3">
        <Checkbox
          id="isGift"
          checked={value.isGift}
          onCheckedChange={(checked) => handleIsGiftChange(checked === true)}
          disabled={disabled}
        />
        <Label htmlFor="isGift" className="tap cursor-pointer">
          This is a gift
        </Label>
      </div>

      {value.isGift && (
        <div id="gift-options-panel" className="mt-3 space-y-4 rounded-md bg-muted p-4">
          <div>
            <Label htmlFor="giftRecipientName">Who is it for?</Label>
            <Input name="giftRecipientName" autoComplete="off"
              id="giftRecipientName"
              type="text"
              className="mt-1.5"
              value={value.giftRecipientName}
              onChange={(e) => handleFieldChange("giftRecipientName", e.target.value)}
              disabled={disabled}
              maxLength={100}
            />
          </div>

          <div>
            <Label htmlFor="giftMessage">Message, printed on a card in the parcel</Label>
            <Textarea name="giftMessage" autoComplete="off"
              id="giftMessage"
              className="mt-1.5 min-h-24 resize-none"
              value={value.giftMessage}
              onChange={(e) =>
                handleFieldChange("giftMessage", e.target.value.slice(0, MAX_MESSAGE_LENGTH))
              }
              disabled={disabled}
              maxLength={MAX_MESSAGE_LENGTH}
            />
            {value.giftMessage.length > 0 && (
              <p className="meta mt-1!" aria-live="polite">
                {value.giftMessage.length} of {MAX_MESSAGE_LENGTH} characters
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="giftRecipientEmail">Their email, if you want us to say when it ships</Label>
            <Input name="giftRecipientEmail" autoComplete="off" spellCheck={false}
              id="giftRecipientEmail"
              type="email"
              className="mt-1.5"
              value={value.giftRecipientEmail}
              onChange={(e) => handleFieldChange("giftRecipientEmail", e.target.value)}
              disabled={disabled}
            />
          </div>

          <div className="flex items-center gap-3">
            <Checkbox
              id="hidePrice"
              checked={value.hidePrice}
              onCheckedChange={(checked) => handleFieldChange("hidePrice", checked === true)}
              disabled={disabled}
            />
            <Label htmlFor="hidePrice" className="tap cursor-pointer">
              Leave the prices off the packing slip
            </Label>
          </div>
        </div>
      )}
    </div>
  );
}

export default GiftOptions;
