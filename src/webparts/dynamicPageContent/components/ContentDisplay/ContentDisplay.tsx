import * as React from 'react';
import styles from './ContentDisplay.module.scss';
import { IConfiguration } from '../../models/IConfiguration';

export interface IContentDisplayProps {
	items: any[];
	config: IConfiguration;
	isEditMode: boolean;
	onConfigure?: () => void;
}

export const ContentDisplay: React.FC<IContentDisplayProps> = (props) => {
	const containerRef = React.useRef<HTMLDivElement>(null);
	const styleElementRef = React.useRef<HTMLStyleElement | null>(null);

	// Apply custom CSS
	React.useEffect(() => {
		if (props.config.customCSS && containerRef.current) {
			// Create or update style element
			if (!styleElementRef.current) {
				styleElementRef.current = document.createElement('style');
				styleElementRef.current.setAttribute('data-webpart-css', 'true');
				document.head.appendChild(styleElementRef.current);
			}

			// Generate a unique scope identifier for this container
			if (!containerRef.current.getAttribute('data-container-id')) {
				const uniqueId = `dpc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
				containerRef.current.setAttribute('data-container-id', uniqueId);
			}

			const actualContainerId = containerRef.current.getAttribute('data-container-id');

			// Scope the CSS to this specific container
			const scopedCSS = props.config.customCSS
				.split('}')
				.map((rule) => {
					const trimmedRule = rule.trim();
					if (!trimmedRule) return '';
					const [selectors, ...declarationParts] = trimmedRule.split('{');
					if (!declarationParts.length) return '';

					// Split selectors and scope each one
					const scopedSelectors = selectors
						.split(',')
						.map((selector) => {
							const trimmedSelector = selector.trim();
							if (!trimmedSelector) return '';
							// Add container scope to each selector
							return `[data-container-id="${actualContainerId}"] ${trimmedSelector}`;
						})
						.filter((s) => s)
						.join(', ');

					return `${scopedSelectors} { ${declarationParts.join('{')}`;
				})
				.filter((rule) => rule)
				.join(' } ');

			styleElementRef.current.textContent = scopedCSS;
		}

		// Cleanup
		return () => {
			if (styleElementRef.current && !props.config.customCSS) {
				styleElementRef.current.remove();
				styleElementRef.current = null;
			}
		};
	}, [props.config.customCSS, props.config.containerId]);

	// Execute custom JavaScript when content is loaded
	React.useEffect(() => {
		if (props.config.customJavaScript && props.items.length > 0) {
			try {
				// Create a function scope to avoid polluting global namespace
				// eslint-disable-next-line no-new-func
				const executeCustomScript = new Function('container', 'items', 'config', props.config.customJavaScript);
				executeCustomScript(containerRef.current, props.items, props.config);
			} catch (error) {
				console.error('Error executing custom JavaScript:', error);
			}
		}
	}, [props.items, props.config.customJavaScript]);

	if (props.items.length === 0) {
		return (
			<div className={styles.contentDisplay}>
				<p className={styles.noItems}>No items found matching the filter criteria.</p>
			</div>
		);
	}

	// Build className and id attributes
	const containerClassName = props.config.containerClass
		? `${styles.contentDisplay} ${props.config.containerClass}`
		: styles.contentDisplay;

	const containerProps: React.HTMLAttributes<HTMLDivElement> = {
		className: containerClassName,
	};

	if (props.config.containerId) {
		containerProps.id = props.config.containerId;
	}

	return (
		<div {...containerProps} ref={containerRef}>
			{props.isEditMode && (
				<div className={styles.header}>
					<h2>Filtered Items ({props.items.length})</h2>
					<button onClick={props.onConfigure} className={styles.configureButton}>
						Configure
					</button>
				</div>
			)}
			<div className={styles.itemsContainer}>
				{props.items.map((item, index) => (
					<div key={item.Id || index} className={styles.itemCard}>
						{props.isEditMode && (
							<div className={styles.itemMetadata}>
								<h3>{item.Title || 'Untitled'}</h3>
								{props.config.column1 && (
									<div className={styles.metadataField}>
										<strong>{props.config.column1}:</strong> {item[props.config.column1] || '-'}
									</div>
								)}
								{props.config.column2 && props.config.column2 !== props.config.column1 && (
									<div className={styles.metadataField}>
										<strong>{props.config.column2}:</strong> {item[props.config.column2] || '-'}
									</div>
								)}
							</div>
						)}
						{props.config.contentColumn && item[props.config.contentColumn] && (
							<div
								className={styles.itemContent}
								dangerouslySetInnerHTML={{ __html: item[props.config.contentColumn] }}
							/>
						)}
					</div>
				))}
			</div>
		</div>
	);
};
