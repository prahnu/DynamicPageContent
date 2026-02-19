import * as React from 'react';
import styles from './DynamicPageContent.module.scss';
import { IDynamicPageContentProps } from './IDynamicPageContentProps';
import { SharePointService, IListOption } from '../services/SharePointService';
import { useSharePointData } from '../hooks/useSharePointData';
import { IConfiguration } from '../models/IConfiguration';
import { ConfigurationPanel } from './ConfigurationPanel/ConfigurationPanel';
import { ContentDisplay } from './ContentDisplay/ContentDisplay';
import { SkeletonLoader } from './SkeletonLoader/SkeletonLoader';

const DynamicPageContent: React.FC<IDynamicPageContentProps> = (props) => {
	const [items, setItems] = React.useState<any[]>([]);
	const [loading, setLoading] = React.useState<boolean>(false);
	const [error, setError] = React.useState<string>('');
	const [configMode, setConfigMode] = React.useState<boolean>(false);
	const [contentReady, setContentReady] = React.useState<boolean>(false);

	const isEditMode = props.displayMode === 2;

	// Initialize service
	const service = React.useMemo(() => new SharePointService(props.context), [props.context]);
	const { lists, columns, loading: loadingConfig, loadLists, loadColumns } = useSharePointData(service);

	// Configuration state
	const [selectedListId, setSelectedListId] = React.useState<string>(props.listId || '');
	const [selectedColumn1, setSelectedColumn1] = React.useState<string>(props.column1 || '');
	const [column1Values, setColumn1Values] = React.useState<IListOption[]>([]);
	const [selectedFilterValue1, setSelectedFilterValue1] = React.useState<string>(props.filterValue1 || '');
	const [selectedColumn2, setSelectedColumn2] = React.useState<string>(props.column2 || '');
	const [filteredColumn2Values, setFilteredColumn2Values] = React.useState<IListOption[]>([]);
	const [selectedFilterValue2, setSelectedFilterValue2] = React.useState<string>(props.filterValue2 || '');
	const [selectedContentColumn, setSelectedContentColumn] = React.useState<string>(props.contentColumn || '');
	const [matchingItems, setMatchingItems] = React.useState<any[]>([]);
	const [selectedItemId, setSelectedItemId] = React.useState<string>(props.selectedItemId || '');
	const [containerClass, setContainerClass] = React.useState<string>(props.containerClass || '');
	const [containerId, setContainerId] = React.useState<string>(props.containerId || '');
	const [customJavaScript, setCustomJavaScript] = React.useState<string>(props.customJavaScript || '');
	const [customCSS, setCustomCSS] = React.useState<string>(props.customCSS || '');

	const [appliedConfig, setAppliedConfig] = React.useState<IConfiguration>({
		listId: props.listId || '',
		column1: props.column1 || '',
		filterValue1: props.filterValue1 || '',
		column2: props.column2 || '',
		filterValue2: props.filterValue2 || '',
		contentColumn: props.contentColumn || '',
		selectedItemId: props.selectedItemId || '',
		containerClass: props.containerClass || '',
		containerId: props.containerId || '',
		customJavaScript: props.customJavaScript || '',
		customCSS: props.customCSS || '',
	});

	// Refresh keys to force reload of dropdown values
	const [refreshKey1, setRefreshKey1] = React.useState<number>(0);
	const [refreshKey2, setRefreshKey2] = React.useState<number>(0);

	// Load filtered items
	const loadFilteredItems = React.useCallback(
		async (config: IConfiguration) => {
			setLoading(true);
			setError('');
			setContentReady(false);
			try {
				const data = await service.getFilteredItems(
					config.listId,
					config.column1,
					config.filterValue1,
					config.column2,
					config.filterValue2,
					config.selectedItemId,
				);
				setItems(data);
				// Delay to show content with fade-in
				setTimeout(() => setContentReady(true), 100);
			} catch (err) {
				setError('Error loading items: ' + ((err as Error).message || 'Unknown error'));
				setContentReady(true);
			} finally {
				setLoading(false);
			}
		},
		[service],
	);

	// Initialize
	React.useEffect(() => {
		void loadLists();
		if (appliedConfig.listId && appliedConfig.column1 && appliedConfig.column2 && appliedConfig.contentColumn) {
			loadFilteredItems(appliedConfig).catch(console.error);
		}
	}, []);

	// Load columns when list is selected
	React.useEffect(() => {
		if (selectedListId) {
			void loadColumns(selectedListId);
		}
	}, [selectedListId, loadColumns]);

	// Load column1 values
	React.useEffect(() => {
		if (selectedListId && selectedColumn1) {
			service
				.getColumnValues(selectedListId, selectedColumn1)
				.then(setColumn1Values)
				.catch(() => setColumn1Values([]));
		} else {
			setColumn1Values([]);
		}
	}, [selectedListId, selectedColumn1, service, refreshKey1]);

	// Load cascading column2 values
	React.useEffect(() => {
		if (selectedListId && selectedColumn1 && selectedFilterValue1 && selectedColumn2) {
			service
				.getColumnValues(selectedListId, selectedColumn2, selectedColumn1, selectedFilterValue1)
				.then(setFilteredColumn2Values)
				.catch(() => setFilteredColumn2Values([]));
		} else {
			setFilteredColumn2Values([]);
		}
	}, [selectedListId, selectedColumn1, selectedFilterValue1, selectedColumn2, service, refreshKey2]);

	// Load matching items
	React.useEffect(() => {
		if (selectedListId && selectedColumn1 && selectedFilterValue1 && selectedColumn2 && selectedFilterValue2) {
			service
				.getMatchingItems(selectedListId, selectedColumn1, selectedFilterValue1, selectedColumn2, selectedFilterValue2)
				.then((items) => {
					setMatchingItems(items);
					if (items.length === 1) {
						setSelectedItemId(items[0].Id.toString());
					} else if (items.length > 1) {
						setSelectedItemId('');
					}
				})
				.catch(() => setMatchingItems([]));
		} else {
			setMatchingItems([]);
			setSelectedItemId('');
		}
	}, [selectedListId, selectedColumn1, selectedFilterValue1, selectedColumn2, selectedFilterValue2, service]);

	const handleApply = (): void => {
		const newConfig: IConfiguration = {
			listId: selectedListId,
			column1: selectedColumn1,
			filterValue1: selectedFilterValue1,
			column2: selectedColumn2,
			filterValue2: selectedFilterValue2,
			contentColumn: selectedContentColumn,
			selectedItemId: selectedItemId,
			containerClass: containerClass,
			containerId: containerId,
			customJavaScript: customJavaScript,
			customCSS: customCSS,
		};
		setAppliedConfig(newConfig);
		setConfigMode(false);
		props.onSave(newConfig);
		if (selectedListId && selectedColumn1 && selectedColumn2) {
			loadFilteredItems(newConfig).catch(console.error);
		}
	};

	const handleConfigure = (): void => {
		setConfigMode(true);
		setSelectedListId(appliedConfig.listId);
		setSelectedColumn1(appliedConfig.column1);
		setSelectedFilterValue1(appliedConfig.filterValue1);
		setSelectedColumn2(appliedConfig.column2);
		setSelectedFilterValue2(appliedConfig.filterValue2);
		setSelectedContentColumn(appliedConfig.contentColumn);
		setSelectedItemId(appliedConfig.selectedItemId || '');
		setContainerClass(appliedConfig.containerClass || '');
		setContainerId(appliedConfig.containerId || '');
		setCustomJavaScript(appliedConfig.customJavaScript || '');
		setCustomCSS(appliedConfig.customCSS || '');
	};

	if (configMode) {
		return (
			<div className={styles.dynamicPageContent}>
				<ConfigurationPanel
					lists={lists}
					columns={columns}
					column1Values={column1Values}
					filteredColumn2Values={filteredColumn2Values}
					matchingItems={matchingItems}
					selectedListId={selectedListId}
					selectedColumn1={selectedColumn1}
					selectedFilterValue1={selectedFilterValue1}
					selectedColumn2={selectedColumn2}
					selectedFilterValue2={selectedFilterValue2}
					selectedContentColumn={selectedContentColumn}
					selectedItemId={selectedItemId}
					containerClass={containerClass}
					containerId={containerId}
					customJavaScript={customJavaScript}
					customCSS={customCSS}
					loadingConfig={loadingConfig}
					onListChange={(listId) => {
						setSelectedListId(listId);
						setSelectedColumn1('');
						setSelectedFilterValue1('');
						setSelectedColumn2('');
						setSelectedFilterValue2('');
					}}
					onColumn1Change={(column) => {
						setSelectedColumn1(column);
						setSelectedFilterValue1('');
					}}
					onFilterValue1Change={(value) => {
						setSelectedFilterValue1(value);
						setSelectedFilterValue2('');
						setSelectedItemId('');
					}}
					onColumn2Change={(column) => {
						setSelectedColumn2(column);
						setSelectedFilterValue2('');
						setFilteredColumn2Values([]);
						setSelectedItemId('');
					}}
					onFilterValue2Change={(value) => {
						setSelectedFilterValue2(value);
						setSelectedItemId('');
					}}
					onContentColumnChange={setSelectedContentColumn}
					onItemIdChange={setSelectedItemId}
					onContainerClassChange={setContainerClass}
					onContainerIdChange={setContainerId}
					onCustomJavaScriptChange={setCustomJavaScript}
					onCustomCSSChange={setCustomCSS}
					onRefreshColumn1Values={() => setRefreshKey1((prev) => prev + 1)}
					onRefreshColumn2Values={() => setRefreshKey2((prev) => prev + 1)}
					onApply={handleApply}
					onCancel={() => setConfigMode(false)}
				/>
			</div>
		);
	}

	if (!appliedConfig.listId) {
		return (
			<div className={styles.dynamicPageContent}>
				<div className={styles.emptyState}>
					<p>{isEditMode ? 'Please configure the web part to display filtered content.' : 'No content configured.'}</p>
					{isEditMode && (
						<button onClick={handleConfigure} className={styles.configureButton}>
							Configure
						</button>
					)}
				</div>
			</div>
		);
	}

	if (loading) {
		return (
			<div className={styles.dynamicPageContent}>
				<SkeletonLoader itemCount={2} />
			</div>
		);
	}

	if (error) {
		return (
			<div className={styles.dynamicPageContent}>
				<div className={styles.errorState}>
					<p>{error}</p>
					{isEditMode && (
						<button onClick={handleConfigure} className={styles.configureButton}>
							Configure
						</button>
					)}
				</div>
			</div>
		);
	}

	return (
		<div className={styles.dynamicPageContent}>
			{!contentReady && (
				<div className={contentReady ? styles.fadeOut : ''}>
					<SkeletonLoader itemCount={1} />
				</div>
			)}
			{contentReady && (
				<div className={styles.contentWrapper}>
					<ContentDisplay items={items} config={appliedConfig} isEditMode={isEditMode} onConfigure={handleConfigure} />
				</div>
			)}
		</div>
	);
};

export default DynamicPageContent;
