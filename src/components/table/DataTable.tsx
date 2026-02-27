import {
  useReactTable, getCoreRowModel, getSortedRowModel,
  getFilteredRowModel, getPaginationRowModel,
  flexRender, type ColumnDef, type SortingState,
  type ColumnFiltersState, type PaginationState,
} from '@tanstack/react-table'
import { useState, useMemo } from 'react'

interface DataTableProps<TData> {
  data: TData[]
  columns: ColumnDef<TData, any>[]
  // Optional: server-side pagination
  rowCount?: number
  pagination?: PaginationState
  onPaginationChange?: (p: PaginationState) => void
  manualPagination?: boolean
  // Optional: global search
  globalFilter?: string
  onGlobalFilterChange?: (v: string) => void
  isLoading?: boolean
}

export function DataTable<TData>({
  data, columns, rowCount, pagination, onPaginationChange,
  manualPagination = false, globalFilter, onGlobalFilterChange, isLoading,
}: DataTableProps<TData>) {
  // Internal state (used when not controlled by parent)
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [internalPagination, setInternalPagination] = useState<PaginationState>({
    pageIndex: 0, pageSize: 10
  })

  const activePagination = pagination ?? internalPagination
  const handlePaginationChange = onPaginationChange ?? setInternalPagination

  const colsMemo = useMemo(() => columns, [columns])

  const table = useReactTable({
    data,
    columns: colsMemo,
    rowCount,
    state: { sorting, columnFilters, pagination: activePagination, globalFilter },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onPaginationChange: handlePaginationChange as any,
    onGlobalFilterChange,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination,
    enableMultiSort: true,
  })

  return (
    <div style={{ overflowX: 'auto' }}>
      {/* Global search */}
      {onGlobalFilterChange && (
        <input
          placeholder="Search..."
          value={globalFilter ?? ''}
          onChange={(e) => onGlobalFilterChange(e.target.value)}
          style={{ marginBottom: 16, padding: '0.6rem 1rem', width: 280, background: '#141923', border: '1px solid #1f2839', borderRadius: 6, color: '#dde5f0' }}
        />
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.87rem' }}>
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((header) => (
                <th
                  key={header.id}
                  onClick={header.column.getToggleSortingHandler()}
                  style={{ padding: '0.75rem 1rem', background: '#141923', borderBottom: '1px solid #1f2839', textAlign: 'left', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: '#566071', cursor: header.column.getCanSort() ? 'pointer' : 'default', userSelect: 'none', whiteSpace: 'nowrap' }}
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                  {{ asc: ' ↑', desc: ' ↓' }[header.column.getIsSorted() as string] ?? ''}
                </th>
              ))}
            </tr>
          ))}
        </thead>

        <tbody>
          {isLoading ? (
            <tr><td colSpan={columns.length} style={{ textAlign: 'center', padding: '2rem', color: '#566071' }}>Loading...</td></tr>
          ) : table.getRowModel().rows.length === 0 ? (
            <tr><td colSpan={columns.length} style={{ textAlign: 'center', padding: '2rem', color: '#566071' }}>No results</td></tr>
          ) : (
            table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                style={{ borderBottom: '1px solid #1f2839', transition: 'background .15s' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(202, 203, 200, 0.02)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '')}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} style={{ padding: '0.75rem 1rem', color: '#8894a8' }}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Pagination controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, flexWrap: 'wrap', gap: 8 }}>
        <span style={{ fontSize: 13, color: '#566071' }}>
          Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()} ({table.getRowCount()} rows)
        </span>
        <div style={{ display: 'flex', gap: 6 }}>
          {[
            { label: '«', fn: () => table.firstPage(), disabled: !table.getCanPreviousPage() },
            { label: '‹', fn: () => table.previousPage(), disabled: !table.getCanPreviousPage() },
            { label: '›', fn: () => table.nextPage(), disabled: !table.getCanNextPage() },
            { label: '»', fn: () => table.lastPage(), disabled: !table.getCanNextPage() },
          ].map(({ label, fn, disabled }) => (
            <button key={label} onClick={fn} disabled={disabled}
              style={{ padding: '0.35rem 0.7rem', background: '#141923', border: '1px solid #1f2839', borderRadius: 6, color: disabled ? '#2e3f50' : '#dde5f0', cursor: disabled ? 'not-allowed' : 'pointer' }}
            >{label}</button>
          ))}
          <select
            value={table.getState().pagination.pageSize}
            onChange={(e) => table.setPageSize(Number(e.target.value))}
            style={{ padding: '0.35rem', background: '#141923', border: '1px solid #1f2839', borderRadius: 6, color: '#dde5f0' }}
          >
            {[5, 10, 20, 50].map(n => <option key={n} value={String(n)}>Show {n}</option>)}
          </select>
        </div>
      </div>
    </div>
  )
}