"use client";

import { useState } from "react";
import { Add, Building, Home, Location } from "@/lib/iconsax";
import { DEMO_ADDRESSES, type SavedAddress } from "@/lib/storefront/account";
import { Button, FieldLabel, Modal, SelectInput, TextInput, usePersistentState, useToast } from "./ui";

const DISTRICTS = ["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet", "Barishal", "Rangpur", "Mymensingh", "Satkhira", "Gazipur", "Narayanganj"];
const LABELS: SavedAddress["label"][] = ["Home", "Office", "Other"];

const EMPTY: SavedAddress = { id: "", label: "Home", name: "", phone: "", district: "Dhaka", area: "", line: "", isDefault: false };

export function AddressesPanel() {
  const toast = useToast();
  const [addresses, setAddresses] = usePersistentState<SavedAddress[]>("miqat.addresses.v1", DEMO_ADDRESSES);
  const [editing, setEditing] = useState<SavedAddress | null>(null);
  const [removing, setRemoving] = useState<SavedAddress | null>(null);

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim() || !editing.phone.trim() || !editing.line.trim() || !editing.area.trim()) {
      toast("Please fill in name, phone, area and address");
      return;
    }
    setAddresses((list) => {
      const isNew = !editing.id;
      const entry = { ...editing, id: editing.id || `addr-${Date.now()}`, isDefault: editing.isDefault || list.length === 0 };
      let next = isNew ? [...list, entry] : list.map((a) => (a.id === entry.id ? entry : a));
      if (entry.isDefault) next = next.map((a) => ({ ...a, isDefault: a.id === entry.id }));
      return next;
    });
    toast(editing.id ? "Address updated" : "Address added");
    setEditing(null);
  }

  function makeDefault(id: string) {
    setAddresses((list) => list.map((a) => ({ ...a, isDefault: a.id === id })));
    toast("Default delivery address updated");
  }

  function remove() {
    if (!removing) return;
    setAddresses((list) => {
      const next = list.filter((a) => a.id !== removing.id);
      if (removing.isDefault && next[0]) next[0] = { ...next[0], isDefault: true };
      return next;
    });
    toast("Address removed");
    setRemoving(null);
  }

  const set = (k: keyof SavedAddress) => (v: string | boolean) => setEditing((e) => (e ? { ...e, [k]: v } : e));

  return (
    <>
      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
        {addresses.map((a) => {
          const IconC = a.label === "Office" ? Building : a.label === "Home" ? Home : Location;
          return (
            <article
              key={a.id}
              className={`flex flex-col gap-4 rounded-[20px] border p-6 ${a.isDefault ? "border-[#f2a39e] bg-[#fffafb]" : "border-[#e1e4ea]"}`}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-base font-medium leading-6 text-[#181b25]">
                  <span className="flex size-8 items-center justify-center rounded-full bg-[#fdf1f4] text-[#89122e]">
                    <IconC size={16} variant="Linear" />
                  </span>
                  {a.label}
                </span>
                {a.isDefault && (
                  <span className="rounded-full bg-[#89122e] px-2.5 py-1 text-xs font-medium leading-4 text-white">Default</span>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-1 tracking-[-0.1px]">
                <p className="text-sm font-medium leading-5 text-[#181b25]">
                  {a.name} · {a.phone}
                </p>
                <p className="text-sm leading-5 text-[#525866]">{a.line}</p>
                <p className="text-sm leading-5 text-[#717784]">
                  {a.area}, {a.district}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-[#f2f5f8] pt-4">
                <Button onClick={() => setEditing(a)}>Edit</Button>
                {!a.isDefault && <Button onClick={() => makeDefault(a.id)}>Set as default</Button>}
                <button
                  onClick={() => setRemoving(a)}
                  className="ml-auto px-2 text-sm font-medium text-[#710610] transition-opacity hover:opacity-75"
                >
                  Remove
                </button>
              </div>
            </article>
          );
        })}

        <button
          onClick={() => setEditing({ ...EMPTY })}
          className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-[20px] border border-dashed border-[#cacfd8] text-[#525866] transition-colors hover:border-[#89122e] hover:bg-[#fffafb] hover:text-[#89122e]"
        >
          <span className="flex size-11 items-center justify-center rounded-full bg-[#fdf1f4] text-[#89122e]">
            <Add size={22} variant="Linear" />
          </span>
          <span className="text-base font-medium">Add a new address</span>
          <span className="text-sm text-[#717784]">Home, office or a gift recipient</span>
        </button>
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} labelledBy="address-title" className="max-w-[560px]">
        {editing && (
          <form onSubmit={save} className="flex flex-col gap-5 p-8">
            <h2 id="address-title" className="text-2xl font-medium leading-8 text-[#181b25]">
              {editing.id ? "Edit address" : "Add a new address"}
            </h2>
            <div role="radiogroup" aria-label="Address label" className="flex gap-2">
              {LABELS.map((l) => (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={editing.label === l}
                  onClick={() => set("label")(l)}
                  className={`rounded-full px-3.5 py-2 text-sm font-medium leading-5 transition-colors ${
                    editing.label === l ? "bg-[#89122e] text-white" : "border border-[#e1e4ea] text-[#181b25] hover:bg-[#f9f9fb]"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <FieldLabel>Full name</FieldLabel>
                <TextInput value={editing.name} onChange={(e) => set("name")(e.target.value)} autoComplete="name" />
              </label>
              <label className="flex flex-col gap-1.5">
                <FieldLabel>Phone number</FieldLabel>
                <TextInput value={editing.phone} onChange={(e) => set("phone")(e.target.value)} inputMode="tel" placeholder="+880 1XXX-XXXXXX" />
              </label>
              <div className="flex flex-col gap-1.5">
                <FieldLabel>District</FieldLabel>
                <SelectInput ariaLabel="District" value={editing.district} onChange={(v) => set("district")(v)} options={DISTRICTS} />
              </div>
              <label className="flex flex-col gap-1.5">
                <FieldLabel>Area / thana</FieldLabel>
                <TextInput value={editing.area} onChange={(e) => set("area")(e.target.value)} placeholder="e.g. Dhanmondi" />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <FieldLabel>Full address</FieldLabel>
              <TextInput value={editing.line} onChange={(e) => set("line")(e.target.value)} placeholder="House, road, block" />
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#181b25]">
              <input
                type="checkbox"
                checked={editing.isDefault}
                onChange={(e) => set("isDefault")(e.target.checked)}
                className="size-4 accent-[#89122e]"
              />
              Use as my default delivery address
            </label>
            <div className="flex gap-3 border-t border-[#f2f5f8] pt-5">
              <Button size="md" block onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button size="md" block variant="primary" type="submit">
                Save address
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!removing} onClose={() => setRemoving(null)} labelledBy="remove-title">
        {removing && (
          <div className="flex flex-col gap-5 p-8">
            <h2 id="remove-title" className="pr-8 text-2xl font-medium leading-8 text-[#181b25]">
              Remove this address?
            </h2>
            <p className="text-base leading-6 text-[#525866]">{removing.line}</p>
            <div className="flex gap-3">
              <Button size="md" block onClick={() => setRemoving(null)}>
                Keep it
              </Button>
              <button
                onClick={remove}
                className="flex h-14 whitespace-nowrap flex-1 items-center justify-center rounded-full bg-[#c42c15] px-4 text-base font-medium text-white hover:bg-[#a92410]"
              >
                Remove
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
