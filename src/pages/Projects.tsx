// The list screen: search with filters, sort, select many, pages, and a panel with one row's details.
import { useMemo, useState } from 'react';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Link } from '@astryxdesign/core/Link';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { MoreMenu } from '@astryxdesign/core/MoreMenu';
import { Pagination } from '@astryxdesign/core/Pagination';
import { PowerSearch, usePowerSearchConfig, type PowerSearchFilter } from '@astryxdesign/core/PowerSearch';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { paginateData, pixel, proportional, Table, TableSelectionToolbar, useTableSelection, useTableSelectionState, useTableSortable, useTableSortableState, type TableColumn } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { Timestamp } from '@astryxdesign/core/Timestamp';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { useToast } from '@astryxdesign/core/Toast';
import { useMediaQuery } from '@astryxdesign/core/hooks';
import { ArrowTopRightOnSquareIcon, EyeIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Page } from '../../kit/Page.tsx';
import { projects as sample, STATUS, type Project } from '../sample.ts';

type Row = Project & Record<string, unknown>;
const FIELDS = [
  { key: 'name', type: 'string', label: 'Name' },
  { key: 'status', type: 'enum', label: 'Status', enumValues: Object.entries(STATUS).map(([value, s]) => ({ value, label: s.label })) },
  { key: 'owner', type: 'string', label: 'Owner' },
  { key: 'visitors', type: 'number', label: 'Visitors' },
] as const;
const PER_PAGE = 10;

export function StatusCell({ status }: { status: Project['status'] }) {
  return <HStack gap={2} vAlign="center"><StatusDot variant={STATUS[status].variant} label={STATUS[status].label} /><Text>{STATUS[status].label}</Text></HStack>;
}

export default function Projects() {
  const toast = useToast();
  const isSmall = useMediaQuery('(max-width: 900px)');
  const [rows, setRows] = useState<Row[]>(() => sample.map((p) => ({ ...p })));
  const [filters, setFilters] = useState<PowerSearchFilter[]>([]);
  const [page, setPage] = useState(1);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(() => new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [doomed, setDoomed] = useState<string[]>([]);
  const [isSure, setIsSure] = useState(false);

  const { config, applyFilters } = usePowerSearchConfig(FIELDS, 'Projects');
  const found = useMemo(() => applyFilters(filters, rows), [applyFilters, filters, rows]);
  const { sortedData, sortConfig } = useTableSortableState<Row>({ data: found, defaultSort: [{ sortKey: 'updated', direction: 'descending' }] });
  const shown = paginateData(sortedData, page, PER_PAGE);
  const { selectionConfig, selectionState } = useTableSelectionState<Row>({ data: shown, idKey: 'id', selectedKeys, setSelectedKeys });
  const sorting = useTableSortable<Row>(sortConfig);
  const selection = useTableSelection<Row>({ ...selectionConfig, getRowLabel: (r) => r.name });
  const open = rows.find((r) => r.id === openId);

  const ask = (ids: string[]) => { setDoomed(ids); setIsSure(true); };
  const remove = () => {
    setRows((all) => all.filter((r) => !doomed.includes(r.id)));
    setSelectedKeys(new Set());
    setOpenId(null);
    setPage(1);
    setIsSure(false);
    toast({ body: doomed.length === 1 ? 'Project deleted' : `${doomed.length} projects deleted` });
  };
  const what = doomed.length === 1 ? rows.find((r) => r.id === doomed[0])?.name ?? 'this project' : `${doomed.length} projects`;

  const name: TableColumn<Row> = { key: 'name', header: 'Name', sortable: true, width: proportional(2), renderCell: (r) => <VStack gap={0}><Link href={`/projects/${r.id}`} weight="medium">{r.name}</Link><Text type="supporting" color="secondary" maxLines={1}>{r.site}</Text></VStack> };
  const status: TableColumn<Row> = { key: 'status', header: 'Status', sortable: true, width: pixel(120), renderCell: (r) => <StatusCell status={r.status} /> };
  const actions: TableColumn<Row> = {
    key: 'actions', header: <VisuallyHidden>Actions</VisuallyHidden>, width: pixel(80), align: 'end',
    renderCell: (r) => <MoreMenu size="sm" label={`Actions for ${r.name}`} items={[
      { label: 'Show details', icon: EyeIcon, onClick: () => setOpenId(r.id) },
      { label: 'Open the site', icon: ArrowTopRightOnSquareIcon, onClick: () => { window.open(`https://${r.site}`, '_blank', 'noopener'); } },
      { type: 'divider' },
      { label: 'Delete', icon: TrashIcon, variant: 'destructive', onClick: () => ask([r.id]) },
    ]} />,
  };
  // A phone or a tablet keeps what people act on. The rest is in the details.
  const columns = isSmall ? [name, status, actions] : [
    name, status,
    { key: 'visitors', header: 'Visitors', sortable: true, align: 'end', width: pixel(110), renderCell: (r) => <Text hasTabularNumbers>{r.visitors.toLocaleString('en')}</Text> } satisfies TableColumn<Row>,
    { key: 'updated', header: 'Changed', sortable: true, width: pixel(130), renderCell: (r) => <Timestamp value={r.updated} format="date" color="secondary" /> } satisfies TableColumn<Row>,
    actions,
  ];

  return (
    <Page title="Projects" about="Every website you look after."
      bar={<PowerSearch config={config} filters={filters} label="Search projects" placeholder="Search or filter: status, owner, visitors…" resultCount={found.length} onChange={(f) => { setFilters([...f]); setPage(1); }} />}
      panel={{
        title: open?.name ?? 'Details', isOpen: Boolean(open), onClose: () => setOpenId(null),
        children: open && (
          <VStack gap={5}>
            <MetadataList>
              <MetadataListItem label="Status"><StatusCell status={open.status} /></MetadataListItem>
              <MetadataListItem label="Address">{open.site}</MetadataListItem>
              <MetadataListItem label="Owner">{open.owner}</MetadataListItem>
              <MetadataListItem label="Visitors">{open.visitors.toLocaleString('en')}</MetadataListItem>
            </MetadataList>
            <HStack gap={2}><Button label="Open project" variant="primary" href={`/projects/${open.id}`} /><Button label="Delete" variant="destructive" onClick={() => ask([open.id])} /></HStack>
          </VStack>
        ),
      }}>
      <VStack gap={4}>
        {selectionState.hasSelection && <TableSelectionToolbar selection={selectionState} startContent={<Button size="sm" variant="destructive" label="Delete" onClick={() => ask([...selectedKeys])} />} />}
        <Table data={shown} columns={columns} idKey="id" hasHover textOverflow="truncate" plugins={{ sorting, selection }} rowCount={found.length} rowIndexStart={(page - 1) * PER_PAGE + 1}
          emptyState={<EmptyState title="No project fits" description="Try fewer filters." actions={<Button label="Clear the search" onClick={() => setFilters([])} />} />} />
        {found.length > PER_PAGE && <HStack hAlign="end"><Pagination page={page} onChange={setPage} totalItems={found.length} pageSize={PER_PAGE} variant={isSmall ? 'compact' : 'pages'} /></HStack>}
      </VStack>
      <AlertDialog isOpen={isSure} onOpenChange={setIsSure} title={`Delete ${what}?`} description="This cannot be undone." cancelLabel="Keep" actionLabel="Delete" onAction={remove} />
    </Page>
  );
}
