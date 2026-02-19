import * as React from 'react';
import { SharePointService, IListOption, IFieldOption } from '../services/SharePointService';

export const useSharePointData = (service: SharePointService) => {
	const [lists, setLists] = React.useState<IListOption[]>([]);
	const [columns, setColumns] = React.useState<IFieldOption[]>([]);
	const [loading, setLoading] = React.useState<boolean>(false);
	const [error, setError] = React.useState<string>('');

	const loadLists = React.useCallback(async () => {
		setLoading(true);
		try {
			const data = await service.getLists();
			setLists(data);
			setError('');
		} catch (err) {
			setError('Error loading lists');
		} finally {
			setLoading(false);
		}
	}, [service]);

	const loadColumns = React.useCallback(
		async (listId: string) => {
			setLoading(true);
			try {
				const data = await service.getColumns(listId);
				setColumns(data);
				setError('');
			} catch (err) {
				setError('Error loading columns');
				setColumns([]);
			} finally {
				setLoading(false);
			}
		},
		[service],
	);

	return {
		lists,
		columns,
		loading,
		error,
		loadLists,
		loadColumns,
	};
};
