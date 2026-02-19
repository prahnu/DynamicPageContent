import { WebPartContext } from '@microsoft/sp-webpart-base';
import { DisplayMode } from '@microsoft/sp-core-library';

export interface IDynamicPageContentProps {
	context: WebPartContext;
	displayMode: DisplayMode;
	listId?: string;
	column1?: string;
	filterValue1?: string;
	column2?: string;
	filterValue2?: string;
	contentColumn?: string;
	selectedItemId?: string;
	containerClass?: string;
	containerId?: string;
	customJavaScript?: string;
	customCSS?: string;
	onSave: (config: {
		listId: string;
		column1: string;
		filterValue1: string;
		column2: string;
		filterValue2: string;
		contentColumn: string;
		selectedItemId?: string;
		containerClass?: string;
		containerId?: string;
		customJavaScript?: string;
		customCSS?: string;
	}) => void;
}
