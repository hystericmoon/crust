import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { Page } from "@crust/blocks";
import { Button } from "../boardui/button";
import { cx } from "../boardui/cx";
import { Input } from "../boardui/input";
import { Textarea } from "../boardui/textarea";
import { Before, field, inner, panel } from "../browse/parts";
import { checkNewPage, createPage, slugify, type NewPageErrors, type NewPageInput } from "../pages/new-page";

export function NewPageForm({
  open,
  existing,
  onCancel,
  onCreate,
}: {
  open: boolean;
  existing: string[];
  onCancel: () => void;
  onCreate: (page: Page) => void;
}) {
  const id = useId();
  const [input, setInput] = useState<NewPageInput>({ title: "", address: "", description: "" });
  // The address follows the title until the owner edits it.
  const [addressTouched, setAddressTouched] = useState(false);
  const [errors, setErrors] = useState<NewPageErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (open) titleRef.current?.focus();
  }, [open]);

  const update = (next: NewPageInput) => {
    setInput(next);
    if (submitted) setErrors(checkNewPage(next, existing));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const found = checkNewPage(input, existing);
    setErrors(found);
    const first = (["title", "address", "description"] as const).find((k) => found[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    onCreate(createPage(input));
  };

  return (
    <section className={panel} id="new-page" aria-labelledby={`${id}-h`} hidden={!open}>
      <form ref={formRef} className={cx(inner, "flex flex-col items-start gap-4 p-5")} onSubmit={submit} noValidate>
        <h2 id={`${id}-h`} className="text-title-3-semibold text-text-primary">New page</h2>
        <Input
          ref={titleRef}
          className={field}
          name="title"
          label="Title (required)"
          isRequired
          validationBehavior="aria"
          value={input.title}
          maxLength={140}
          isInvalid={!!errors.title}
          errorMessage={errors.title}
          hint="Shown in the browser tab and in search results."
          onChange={(title) => update({ ...input, title, address: addressTouched ? input.address : slugify(title) })}
        />
        <Input
          className={field}
          name="address"
          label="Address (required)"
          isRequired
          validationBehavior="aria"
          leadingAddon={<Before>/</Before>}
          value={input.address}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck="false"
          isInvalid={!!errors.address}
          errorMessage={errors.address}
          hint={`Lowercase letters, numbers and dashes. The page will live at /${input.address || "your-address"}.`}
          onChange={(address) => {
            setAddressTouched(true);
            update({ ...input, address });
          }}
        />
        <Textarea
          className={field}
          name="description"
          label="Description (optional, add it before publishing)"
          validationBehavior="aria"
          value={input.description}
          rows={2}
          isInvalid={!!errors.description}
          hint={errors.description ?? "One or two sentences search engines show under the title."}
          onChange={(description) => update({ ...input, description })}
        />
        <div className="flex flex-wrap gap-2">
          <Button type="submit">Create and open</Button>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        </div>
      </form>
    </section>
  );
}
