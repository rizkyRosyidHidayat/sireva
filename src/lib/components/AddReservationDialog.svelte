<script lang="ts">
  import * as Form from "$lib/components/ui/form";
  import { Input } from "$lib/components/ui/input";
  import ResponsiveDialog from "$lib/components/ResponsiveDialog.svelte";
  import { superForm } from "sveltekit-superforms";
  import { zod4Client } from "sveltekit-superforms/adapters";
  import { z } from "zod";
  import { format } from "date-fns";
  import { Button } from "$lib/components/ui/button";
  import { ADMIN_WA_NUMBER } from "@/utils";

  let {
    open = $bindable(false),
    time,
    date,
  }: { open: boolean; time: string; date: string } = $props();

  const formSchema = z.object({
    name: z.string().min(2, "Name is required"),
    phone: z.string().min(5, "Phone is required"),
  });

  let showSuccess = $state(false);
  let showError = $state(false);
  let errorMessage = $state("");

  const form = superForm(
    {
      name: "",
      phone: "",
    },
    {
      SPA: true,
      validators: zod4Client(formSchema),
      async onUpdate({ form }) {
        if (form.valid) {
          try {
            const res = await fetch("/api/reservation", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...form.data,
                date,
                time,
              }),
            });

            if (res.ok) {
              open = false;
              showSuccess = true;
            } else {
              let text = "Failed to add reservation";
              try {
                const data = await res.json();
                text = data.message || text;
              } catch (e) {
                text = (await res.text()) || text;
              }
              errorMessage = text;
              showError = true;
            }
          } catch (e) {
            errorMessage = "Network error. Please try again.";
            showError = true;
          }
        }
      },
    },
  );

  const { form: formData, enhance } = form;

  function handleSuccessClose() {
    showSuccess = false;
    window.location.reload();
  }
</script>

<ResponsiveDialog
  bind:open
  title="Add Reservation"
  description="Fill in the details below to create a new reservation."
>
  <form method="POST" use:enhance class="space-y-4">
    <div class="flex justify-end text-sm">
      <span class="text-muted-foreground"
        >{date ? format(new Date(date), "EEE MMM d, yyyy") : ""}</span
      >
      <span class="text-muted-foreground ml-2">{time}</span>
    </div>
    <Form.Field {form} name="name">
      <Form.Control>
        {#snippet children({ props })}
          <Form.Label>Name</Form.Label>
          <Input
            {...props}
            bind:value={$formData.name}
            placeholder="John Doe"
          />
        {/snippet}
      </Form.Control>
      <Form.FieldErrors />
    </Form.Field>

    <Form.Field {form} name="phone">
      <Form.Control>
        {#snippet children({ props })}
          <Form.Label>Phone Number</Form.Label>
          <Input
            {...props}
            bind:value={$formData.phone}
            type="tel"
            placeholder="08123456789"
          />
        {/snippet}
      </Form.Control>
      <Form.FieldErrors />
    </Form.Field>
    <div class="pt-4 flex justify-end">
      <Form.Button size="lg" type="submit" class="w-full"
        >Create Reservation</Form.Button
      >
    </div>
  </form>
</ResponsiveDialog>

<ResponsiveDialog
  bind:open={showSuccess}
  title="Success"
  description="Reservation added successfully."
>
  <div class="space-y-4 pt-4">
    <p>
      Your reservation for <strong
        >{date ? format(new Date(date), "EEE MMM d, yyyy") : ""}</strong
      >
      at <strong>{time}</strong> has been created.
    </p>
    <div class="flex flex-col gap-2">
      <a
        href={`https://wa.me/${ADMIN_WA_NUMBER}?text=Hi Admin, I have made a reservation for ${date ? format(new Date(date), "EEE MMM d, yyyy") : ""} at ${time}. Name: ${$formData.name}, Phone: ${$formData.phone}`}
        target="_blank"
        rel="noopener noreferrer"
        class="w-full"
      >
        <Button class="w-full bg-[#25D366] hover:bg-[#1DA851] text-white"
          >Chat Admin via WhatsApp</Button
        >
      </a>
      <Button variant="outline" class="w-full" onclick={handleSuccessClose}
        >Close</Button
      >
    </div>
  </div>
</ResponsiveDialog>

<ResponsiveDialog
  bind:open={showError}
  title="Error"
  description="Failed to add reservation."
>
  <div class="space-y-4 pt-4">
    <p class="text-destructive font-medium">{errorMessage}</p>
    <Button class="w-full" onclick={() => (showError = false)}>Close</Button>
  </div>
</ResponsiveDialog>
