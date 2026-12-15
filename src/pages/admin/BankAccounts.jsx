import { useState } from 'react'
import { Plus } from 'lucide-react'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import Field from '@/components/Field'
import Modal, { ConfirmDialog } from '@/components/Modal'
import StatusBadge from '@/components/StatusBadge'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { useForm } from '@/hooks/useForm'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { adminListBankAccounts, deleteBankAccount, saveBankAccount } from '@/services/bankAccounts'

function BankForm({ account, onClose, onSaved }) {
  const toast = useToast()
  const { values, set, errors, setErrors } = useForm(
    account ? { ...account } : { bank_name: '', account_number: '', account_holder: '', is_active: true, sort_order: 0 },
  )
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (values.bank_name.trim().length < 2) errs.bank_name = 'Isi nama bank.'
    if (!/^[0-9 .-]{5,30}$/.test(values.account_number.trim())) errs.account_number = 'Nomor rekening hanya angka (boleh spasi, titik, atau tanda hubung).'
    if (values.account_holder.trim().length < 2) errs.account_holder = 'Isi nama pemilik rekening.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      await saveBankAccount({ ...values, account_number: values.account_number.trim() }, account?.id)
      toast.success('Rekening disimpan.')
      onSaved()
      onClose()
    } catch (err) {
      toast.error(err.message)
      setBusy(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={account ? 'Ubah rekening' : 'Rekening baru'}
      size="sm"
      footer={
        <>
          <button className="btn-outline" onClick={onClose} disabled={busy}>Batal</button>
          <button className="btn-dark" type="submit" form="bank-form" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
        </>
      }
    >
      <form id="bank-form" onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Nama bank" error={errors.bank_name} required><input className="input" value={values.bank_name} onChange={set('bank_name')} placeholder="Bank Syariah Indonesia" /></Field>
        <Field label="Nomor rekening" error={errors.account_number} required><input className="input tabular" inputMode="numeric" value={values.account_number} onChange={set('account_number')} /></Field>
        <Field label="Atas nama" error={errors.account_holder} required><input className="input" value={values.account_holder} onChange={set('account_holder')} placeholder="Yayasan Rumah Peduli" /></Field>
        <Field label="Urutan tampil" hint="Angka kecil tampil lebih dulu."><input className="input w-24" type="number" value={values.sort_order} onChange={set('sort_order')} /></Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={values.is_active} onChange={set('is_active')} className="h-4 w-4 rounded" /> Aktif, tampil sebagai pilihan rekening tujuan
        </label>
      </form>
    </Modal>
  )
}

export default function BankAccounts() {
  useDocumentTitle('Rekening bank')
  const toast = useToast()
  const state = useAsync(adminListBankAccounts, [])
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  const remove = async () => {
    setBusy(true)
    try {
      await deleteBankAccount(deleting.id)
      toast.success('Rekening dihapus.')
      setDeleting(null)
      state.reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Rekening bank"
        description="Rekening yayasan yang ditampilkan kepada donatur. Gunakan hanya rekening atas nama lembaga."
        actions={<button className="btn-dark" onClick={() => setEditing('new')}><Plus className="h-4 w-4" aria-hidden /> Rekening baru</button>}
      />
      {state.loading ? (
        <LoadingState />
      ) : state.error ? (
        <ErrorState error={state.error} onRetry={state.reload} />
      ) : state.data.length === 0 ? (
        <EmptyState title="Belum ada rekening" action={<button className="btn-dark" onClick={() => setEditing('new')}>Tambah rekening</button>}>
          Donatur belum bisa berdonasi lewat transfer sampai minimal satu rekening aktif ditambahkan.
        </EmptyState>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>Bank</th><th>Nomor</th><th>Atas nama</th><th>Status</th><th><span className="sr-only">Aksi</span></th></tr></thead>
            <tbody>
              {state.data.map((b) => (
                <tr key={b.id}>
                  <td className="font-semibold text-nila-900">{b.bank_name}</td>
                  <td className="tabular">{b.account_number}</td>
                  <td>{b.account_holder}</td>
                  <td><StatusBadge status={b.is_active ? 'active' : 'inactive'}>{b.is_active ? 'Aktif' : 'Nonaktif'}</StatusBadge></td>
                  <td className="whitespace-nowrap text-right">
                    <button className="btn-outline btn-sm" onClick={() => setEditing(b)}>Ubah</button>
                    <button className="btn-ghost btn-sm text-red-700" onClick={() => setDeleting(b)}>Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <BankForm account={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={state.reload} />}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus rekening?"
        message="Donasi lama yang memakai rekening ini tetap tersimpan. Bila rekening hanya tidak dipakai lagi, cukup nonaktifkan."
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        busy={busy}
      />
    </>
  )
}
