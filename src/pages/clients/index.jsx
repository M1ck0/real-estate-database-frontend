import { useState } from "react";

import { Link } from "react-router-dom";
import {
  PencilSquareIcon,
  TrashIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/16/solid";
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";

import Input from "common/components/input";
import Badge from "common/components/badge";
import Table from "common/components/table";
import Button from "common/components/button";
import Switch from "common/components/switch";
import PageTitle from "common/components/page-title";

import useClients from "common/hooks/use-clients";

import { supabase } from "client";

const Active = ({ data }) => {
  const onSwitch = async () => {
    await supabase
      .from("client_preferences")
      .update({ active: !data?.client_preferences?.active })
      .eq("client", data?.id);
  };

  return <Switch value={data?.client_preferences?.active} onChange={onSwitch} />;
};

const ConfirmDeleteModal = ({ client, onConfirm, onCancel, loading }) => (
  <Dialog open={!!client} onClose={onCancel} className="relative z-50">
    <DialogBackdrop className="fixed inset-0 bg-black/30 backdrop-blur-sm" />
    <div className="fixed inset-0 flex items-center justify-center p-4">
      <DialogPanel className="w-full max-w-sm rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="p-6">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-red-50">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />
          </div>
          <DialogTitle className="text-base font-semibold text-slate-900">
            Obriši klijenta
          </DialogTitle>
          <p className="mt-2 text-sm text-slate-500">
            Da li ste sigurni da želite obrisati{" "}
            <span className="font-medium text-slate-800">{client?.name}</span>? Ova akcija
            se ne može poništiti.
          </p>
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            Odustani
          </Button>
          <Button color="red" onClick={onConfirm} loading={loading}>
            Obriši
          </Button>
        </div>
      </DialogPanel>
    </div>
  </Dialog>
);

const Clients = ({ rent, sale }) => {
  const [searchText, setSearchText] = useState("");
  const [clientToDelete, setClientToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { data: clients, getData } = useClients();

  const handleDelete = async () => {
    if (!clientToDelete) return;
    setDeleting(true);

    // Delete junction rows first, then preferences, then the client
    await supabase
      .from("client_preference_locations")
      .delete()
      .in(
        "client_preference_id",
        (
          await supabase
            .from("client_preferences")
            .select("id")
            .eq("client", clientToDelete.id)
        ).data?.map((r) => r.id) ?? [],
      );

    await supabase.from("client_preferences").delete().eq("client", clientToDelete.id);

    await supabase.from("clients").delete().eq("id", clientToDelete.id);

    setClientToDelete(null);
    setDeleting(false);
    getData();
  };

  const header = [
    {
      name: "Ime",
      accessor: "*",
      render: (data) => (
        <Link
          to={`/clients/${data?.id}`}
          className="font-medium text-teal-700 hover:underline"
        >
          {data?.name}
        </Link>
      ),
    },
    { name: "Broj telefona", accessor: "phone_number" },
    {
      name: "Tip nekretnine",
      accessor: "client_preferences",
      render: (data) => <Badge text={data?.type || "/"} />,
    },
    {
      name: "Status",
      accessor: "client_preferences",
      render: (data) => <Badge text={data?.status?.toUpperCase()} />,
    },
    {
      name: "Sprat",
      accessor: "client_preferences",
      render: (data) => data?.floor || "/",
    },
    {
      name: "Sobe",
      accessor: "client_preferences",
      render: (data) => data?.bedrooms || "/",
    },
    {
      name: "Kupatila",
      accessor: "client_preferences",
      render: (data) => data?.bathrooms || "/",
    },
    {
      name: "Lokacija",
      accessor: "client_preferences",
      render: (data) =>
        data?.client_preference_locations
          ?.map((cpl) => cpl?.locations?.name)
          .filter(Boolean)
          .join(", ") ||
        data?.location?.name ||
        "—",
    },
    {
      name: "Minimalna cijena",
      accessor: "client_preferences",
      render: (data) =>
        new Intl.NumberFormat("en-US", { style: "currency", currency: "EUR" }).format(
          data?.min_price || 0,
        ),
    },
    {
      name: "Maksimalna cijena",
      accessor: "client_preferences",
      render: (data) =>
        new Intl.NumberFormat("en-US", { style: "currency", currency: "EUR" }).format(
          data?.max_price || 0,
        ),
    },
    { name: "Agent", accessor: "agent", render: (data) => data?.name || "/" },
    {
      name: "Aktivan",
      accessor: "*",
      render: (data) => <Active data={data} />,
    },
    {
      name: "Akcije",
      accessor: "*",
      render: (data) => (
        <div className="flex items-center gap-1">
          <Link
            to={`/clients/edit/${data?.id}`}
            className="inline-flex items-center justify-center rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <PencilSquareIcon className="size-4" />
          </Link>
          <button
            type="button"
            onClick={() => setClientToDelete(data)}
            className="inline-flex items-center justify-center rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <TrashIcon className="size-4" />
          </button>
        </div>
      ),
    },
  ];

  const filtered = clients
    ?.filter((item) =>
      JSON.stringify(item)?.toLowerCase()?.includes(searchText?.toLowerCase()),
    )
    ?.filter((item) =>
      sale
        ? item?.client_preferences?.status === "sale"
        : rent
          ? item?.client_preferences?.status === "rent"
          : item,
    );

  return (
    <div>
      <ConfirmDeleteModal
        client={clientToDelete}
        onConfirm={handleDelete}
        onCancel={() => setClientToDelete(null)}
        loading={deleting}
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <PageTitle subtitle={`${filtered?.length ?? 0} klijenata`}>Klijenti</PageTitle>
        <Link to="/clients/new">
          <Button>Kreiraj novog klijenta</Button>
        </Link>
      </div>
      <div className="mb-5 max-w-xs">
        <Input placeholder="Pretraga klijenata..." onChange={setSearchText} />
      </div>

      <Table data={filtered} header={header} totalElements={filtered?.length} />
    </div>
  );
};

export default Clients;
