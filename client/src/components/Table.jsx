import EmptyState from './EmptyState.jsx';
import LoadingState from './LoadingState.jsx';

export default function Table({
  columns,
  rows,
  loading = false,
  emptyTitle = 'Nothing here yet',
  emptyMessage = 'No rows match your current filters.',
  onView,
  onEdit,
  onDelete,
  canView = true,
  canEdit = false,
  canDelete = false
}) {
  if (loading) {
    return <LoadingState label="Loading records..." />;
  }

  if (!rows.length) {
    return <EmptyState title={emptyTitle} description={emptyMessage} />;
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.header}>{column.header}</th>
            ))}
            {(canView || canEdit || canDelete) && <th className="table__actions-col">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id || row.id}>
              {columns.map((column) => (
                <td key={column.header}>{column.render ? column.render(row) : row[column.key]}</td>
              ))}
              {(canView || canEdit || canDelete) && (
                <td>
                  <div className="table-actions">
                    {canView && (
                      <button type="button" className="btn btn--tiny btn--ghost" onClick={() => onView?.(row)}>
                        View
                      </button>
                    )}
                    {canEdit && (
                      <button type="button" className="btn btn--tiny btn--primary" onClick={() => onEdit?.(row)}>
                        Edit
                      </button>
                    )}
                    {canDelete && (
                      <button type="button" className="btn btn--tiny btn--danger" onClick={() => onDelete?.(row)}>
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

