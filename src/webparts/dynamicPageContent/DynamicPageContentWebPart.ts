import * as React from 'react';
import * as ReactDom from 'react-dom';
import { Version } from '@microsoft/sp-core-library';
import { IPropertyPaneConfiguration } from '@microsoft/sp-property-pane';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import { IReadonlyTheme } from '@microsoft/sp-component-base';

import DynamicPageContent from './components/DynamicPageContent';
import { IDynamicPageContentProps } from './components/IDynamicPageContentProps';

export interface IDynamicPageContentWebPartProps {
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
}

export default class DynamicPageContentWebPart extends BaseClientSideWebPart<IDynamicPageContentWebPartProps> {
	private handleSaveConfiguration = (config: {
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
	}): void => {
		this.properties.listId = config.listId;
		this.properties.column1 = config.column1;
		this.properties.filterValue1 = config.filterValue1;
		this.properties.column2 = config.column2;
		this.properties.filterValue2 = config.filterValue2;
		this.properties.contentColumn = config.contentColumn;
		this.properties.selectedItemId = config.selectedItemId;
		this.properties.containerClass = config.containerClass;
		this.properties.containerId = config.containerId;
		this.properties.customJavaScript = config.customJavaScript;
		this.properties.customCSS = config.customCSS;
	};

	public render(): void {
		const element: React.ReactElement<IDynamicPageContentProps> = React.createElement(DynamicPageContent, {
			context: this.context,
			displayMode: this.displayMode,
			listId: this.properties.listId || '',
			column1: this.properties.column1 || '',
			filterValue1: this.properties.filterValue1 || '',
			column2: this.properties.column2 || '',
			filterValue2: this.properties.filterValue2 || '',
			contentColumn: this.properties.contentColumn || '',
			selectedItemId: this.properties.selectedItemId || '',
			containerClass: this.properties.containerClass || '',
			containerId: this.properties.containerId || '',
			customJavaScript: this.properties.customJavaScript || '',
			customCSS: this.properties.customCSS || '',
			onSave: this.handleSaveConfiguration,
		});

		ReactDom.render(element, this.domElement);
	}

	protected onInit(): Promise<void> {
		return super.onInit();
	}

	protected onThemeChanged(currentTheme: IReadonlyTheme | undefined): void {
		if (!currentTheme) {
			return;
		}

		const { semanticColors } = currentTheme;

		if (semanticColors) {
			this.domElement.style.setProperty('--bodyText', semanticColors.bodyText || null);
			this.domElement.style.setProperty('--link', semanticColors.link || null);
			this.domElement.style.setProperty('--linkHovered', semanticColors.linkHovered || null);
		}
	}

	protected onDispose(): void {
		ReactDom.unmountComponentAtNode(this.domElement);
	}

	protected get dataVersion(): Version {
		return Version.parse('1.0');
	}

	protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
		return {
			pages: [
				{
					header: {
						description: 'All configuration is done on the page itself. Click Configure button on the page.',
					},
					groups: [],
				},
			],
		};
	}

	protected get disableReactivePropertyChanges(): boolean {
		return false;
	}

	protected get isRenderAsync(): boolean {
		return false;
	}
}
