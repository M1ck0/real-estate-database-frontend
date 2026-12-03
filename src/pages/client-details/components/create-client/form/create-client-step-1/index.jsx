import { Controller } from "react-hook-form";

import Input from "common/components/input";
import Select from "common/components/select";
import MultiSelect from "common/components/multi-select";
import Button from "common/components/button";

import useLocations from "common/hooks/use-locations";

import { building, propertyStatus, propertyType } from "common/constants";

import { sortByName } from "common/utils";

const FieldRow = ({ label, hint, required, children }) => (
  <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-start sm:justify-between">
    <div className="sm:w-48 sm:flex-shrink-0">
      <p className="text-sm font-medium text-slate-800">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </p>
      {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
    </div>
    <div className="flex-1 sm:max-w-[360px]">{children}</div>
  </div>
);

const CreateClientStep1 = ({ loading, clientId, control }) => {
  const { data: locations } = useLocations();

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-6 py-4">
        <h1 className="text-lg font-semibold text-slate-900">Detalji klijenta</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          {clientId
            ? "Izmijenite podatke o klijentu"
            : "Unesite podatke o novom klijentu"}
        </p>
      </div>

      <div className="divide-y divide-slate-100 px-6">
        {/* ── Basic info ── */}
        <Controller
          name="name"
          control={control}
          rules={{ required: "Ime je obavezno" }}
          render={({ field, fieldState: { error } }) => (
            <FieldRow label="Ime" hint="Ime i prezime klijenta" required>
              <Input placeholder="Npr. Marko Marković" error={error} {...field} />
            </FieldRow>
          )}
        />

        <Controller
          name="phone"
          control={control}
          rules={{ required: "Telefon je obavezan" }}
          render={({ field, fieldState: { error } }) => (
            <FieldRow label="Telefon" hint="Kontakt telefon" required>
              <Input placeholder="+387 61 000 000" type="tel" error={error} {...field} />
            </FieldRow>
          )}
        />

        {/* ── Preferences ── */}
        <div className="py-3">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Preferencije nekretnine
          </p>

          <Controller
            name="minPrice"
            control={control}
            rules={{ required: "Minimalna cijena je obavezna" }}
            render={({ field, fieldState: { error } }) => (
              <FieldRow label="Cijena od" hint="Minimalni budžet" required>
                <Input
                  prefix="€"
                  placeholder="0"
                  type="number"
                  error={error}
                  {...field}
                />
              </FieldRow>
            )}
          />

          <Controller
            name="maxPrice"
            control={control}
            rules={{ required: "Maksimalna cijena je obavezna" }}
            render={({ field, fieldState: { error } }) => (
              <FieldRow label="Cijena do" hint="Maksimalni budžet" required>
                <Input
                  prefix="€"
                  placeholder="0"
                  type="number"
                  error={error}
                  {...field}
                />
              </FieldRow>
            )}
          />

          <Controller
            name="locations"
            control={control}
            render={({ field, fieldState: { error } }) => (
              <FieldRow label="Lokacije" hint="Željene lokacije">
                <MultiSelect
                  placeholder="Odaberite lokacije..."
                  data={sortByName(locations)}
                  error={error}
                  {...field}
                />
              </FieldRow>
            )}
          />

          <Controller
            name="type"
            control={control}
            rules={{ required: "Tip nekretnine je obavezan" }}
            render={({ field, fieldState: { error } }) => (
              <FieldRow label="Tip" hint="Vrsta nekretnine" required>
                <Select
                  placeholder="Odaberite tip..."
                  data={propertyType}
                  error={error}
                  {...field}
                />
              </FieldRow>
            )}
          />

          <Controller
            name="status"
            control={control}
            rules={{ required: "Status je obavezan" }}
            render={({ field, fieldState: { error } }) => (
              <FieldRow label="Status" hint="Kupovina ili najam" required>
                <Select
                  placeholder="Odaberite status..."
                  data={propertyStatus}
                  error={error}
                  {...field}
                />
              </FieldRow>
            )}
          />

          <Controller
            name="building"
            control={control}
            render={({ field, fieldState: { error } }) => (
              <FieldRow label="Gradnja" hint="Tip gradnje">
                <Select
                  placeholder="Odaberite gradnju..."
                  data={building}
                  error={error}
                  {...field}
                />
              </FieldRow>
            )}
          />

          <Controller
            name="bedrooms"
            control={control}
            render={({ field, fieldState: { error } }) => (
              <FieldRow label="Sobe" hint="Željeni broj soba">
                <Input placeholder="Npr. 2" type="number" error={error} {...field} />
              </FieldRow>
            )}
          />

          <Controller
            name="bathrooms"
            control={control}
            render={({ field, fieldState: { error } }) => (
              <FieldRow label="Kupatila" hint="Željeni broj kupatila">
                <Input placeholder="Npr. 1" type="number" error={error} {...field} />
              </FieldRow>
            )}
          />

          <Controller
            name="floor"
            control={control}
            render={({ field, fieldState: { error } }) => (
              <FieldRow label="Sprat" hint="Željeni sprat">
                <Input placeholder="Npr. 3" type="number" error={error} {...field} />
              </FieldRow>
            )}
          />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
        <p className="text-xs text-slate-400">
          Polja označena sa <span className="text-red-500">*</span> su obavezna
        </p>
        <Button type="submit" loading={loading}>
          {clientId ? "Sačuvaj izmjene" : "Kreiraj klijenta"}
        </Button>
      </div>
    </div>
  );
};

export default CreateClientStep1;
