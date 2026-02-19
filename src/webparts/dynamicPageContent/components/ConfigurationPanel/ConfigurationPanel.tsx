import * as React from 'react';
import styles from './ConfigurationPanel.module.scss';
import { IListOption, IFieldOption } from '../../services/SharePointService';
import { CodeEditor } from './CodeEditor';

export interface IConfigurationPanelProps {
	lists: IListOption[];
	columns: IFieldOption[];
	column1Values: IListOption[];
	filteredColumn2Values: IListOption[];
	matchingItems: any[];
	selectedListId: string;
	selectedColumn1: string;
	selectedFilterValue1: string;
	selectedColumn2: string;
	selectedFilterValue2: string;
	selectedContentColumn: string;
	selectedItemId: string;
	containerClass: string;
	containerId: string;
	customJavaScript: string;
	customCSS: string;
	loadingConfig: boolean;
	onListChange: (listId: string) => void;
	onColumn1Change: (column: string) => void;
	onFilterValue1Change: (value: string) => void;
	onColumn2Change: (column: string) => void;
	onFilterValue2Change: (value: string) => void;
	onContentColumnChange: (column: string) => void;
	onItemIdChange: (itemId: string) => void;
	onContainerClassChange: (className: string) => void;
	onContainerIdChange: (id: string) => void;
	onCustomJavaScriptChange: (script: string) => void;
	onCustomCSSChange: (css: string) => void;
	onRefreshColumn1Values: () => void;
	onRefreshColumn2Values: () => void;
	onApply: () => void;
	onCancel: () => void;
}

export const ConfigurationPanel: React.FC<IConfigurationPanelProps> = (props) => {
	const isApplyDisabled =
		!props.selectedListId ||
		!props.selectedColumn1 ||
		!props.selectedColumn2 ||
		!props.selectedContentColumn ||
		(props.matchingItems.length > 1 && !props.selectedItemId);

	return (
		<div className={styles.configurationPanel}>
			<h3>Configure Filters</h3>

			<div className={styles.formGroup}>
				<label>Select a List:</label>
				<select
					value={props.selectedListId}
					onChange={(e) => props.onListChange(e.target.value)}
					className={styles.select}>
					<option value=''>-- Select a list --</option>
					{props.lists.map((list) => (
						<option key={list.key} value={list.key}>
							{list.text}
						</option>
					))}
				</select>
			</div>

			{props.selectedListId && (
				<>
					<div className={styles.formGroup}>
						<label>Select First Column:</label>
						<select
							value={props.selectedColumn1}
							onChange={(e) => props.onColumn1Change(e.target.value)}
							disabled={props.loadingConfig || props.columns.length === 0}
							className={styles.select}>
							<option value=''>-- Select a column --</option>
							{props.columns.map((col) => (
								<option key={col.key} value={col.key}>
									{col.text}
								</option>
							))}
						</select>
					</div>

					{props.selectedColumn1 && (
						<div className={styles.formGroup}>
							<label>Filter Value for First Column:</label>
							<div className={styles.selectWithRefresh}>
								<select
									value={props.selectedFilterValue1}
									onChange={(e) => props.onFilterValue1Change(e.target.value)}
									disabled={props.loadingConfig || props.column1Values.length === 0}
									className={styles.select}>
									<option value=''>-- Select a value --</option>
									{props.column1Values.map((val) => (
										<option key={val.key} value={val.key}>
											{val.text}
										</option>
									))}
								</select>
								<button
									onClick={props.onRefreshColumn1Values}
									disabled={props.loadingConfig}
									className={styles.refreshButton}
									title='Refresh dropdown values'>
									↻
								</button>
							</div>
							<p className={styles.helpText}>Click refresh (↻) if new values don't appear</p>
						</div>
					)}

					<div className={styles.formGroup}>
						<label>Select Second Column:</label>
						<select
							value={props.selectedColumn2}
							onChange={(e) => props.onColumn2Change(e.target.value)}
							disabled={props.loadingConfig || props.columns.length === 0}
							className={styles.select}>
							<option value=''>-- Select a column --</option>
							{props.columns.map((col) => (
								<option key={col.key} value={col.key}>
									{col.text}
								</option>
							))}
						</select>
					</div>

					{props.selectedColumn2 && props.selectedFilterValue1 && (
						<div className={styles.formGroup}>
							<label>Select Value from Second Column:</label>
							<div className={styles.selectWithRefresh}>
								<select
									value={props.selectedFilterValue2}
									onChange={(e) => props.onFilterValue2Change(e.target.value)}
									disabled={props.loadingConfig || props.filteredColumn2Values.length === 0}
									className={styles.select}>
									<option value=''>-- Select a value --</option>
									{props.filteredColumn2Values.map((val) => (
										<option key={val.key} value={val.key}>
											{val.text}
										</option>
									))}
								</select>
								<button
									onClick={props.onRefreshColumn2Values}
									disabled={props.loadingConfig}
									className={styles.refreshButton}
									title='Refresh dropdown values'>
									↻
								</button>
							</div>
							{props.loadingConfig && <p className={styles.loadingText}>Loading filtered values...</p>}
							<p className={styles.helpText}>Click refresh (↻) if new values don't appear</p>
						</div>
					)}

					{props.matchingItems.length > 1 && (
						<div className={styles.formGroup}>
							<label>Select Item to Display ({props.matchingItems.length} items found):</label>
							<select
								value={props.selectedItemId}
								onChange={(e) => props.onItemIdChange(e.target.value)}
								className={styles.select}>
								<option value=''>-- Select an item --</option>
								{props.matchingItems.map((item) => (
									<option key={item.Id} value={item.Id.toString()}>
										{item.Title || `Item ${item.Id}`}
									</option>
								))}
							</select>
						</div>
					)}

					{props.matchingItems.length === 1 && (
						<div className={styles.successMessage}>
							<p>
								✓ One item found and auto-selected:{' '}
								<strong>{props.matchingItems[0].Title || `Item ${props.matchingItems[0].Id}`}</strong>
							</p>
						</div>
					)}

					<div className={styles.formGroup}>
						<label>Select Content Column (Rich Text/HTML):</label>
						<select
							value={props.selectedContentColumn}
							onChange={(e) => props.onContentColumnChange(e.target.value)}
							disabled={props.loadingConfig || props.columns.length === 0}
							className={styles.select}>
							<option value=''>-- Select a column --</option>
							{props.columns.map((col) => (
								<option key={col.key} value={col.key}>
									{col.text}
								</option>
							))}
						</select>
					</div>

					<div className={styles.divider} />

					<h4 className={styles.sectionTitle}>Optional Container Attributes</h4>

					<div className={styles.formGroup}>
						<label>Container CSS Class (optional):</label>
						<input
							type='text'
							value={props.containerClass}
							onChange={(e) => props.onContainerClassChange(e.target.value)}
							placeholder='e.g., my-custom-class'
							className={styles.input}
						/>
						<p className={styles.helpText}>Add custom CSS class to the content container</p>
					</div>

					<div className={styles.formGroup}>
						<label>Container ID (optional):</label>
						<input
							type='text'
							value={props.containerId}
							onChange={(e) => props.onContainerIdChange(e.target.value)}
							placeholder='e.g., my-custom-id'
							className={styles.input}
						/>
						<p className={styles.helpText}>Add custom ID to the content container</p>
					</div>

					<div className={styles.formGroup}>
						<label>Custom JavaScript (optional):</label>
						<CodeEditor
							value={props.customJavaScript}
							onChange={props.onCustomJavaScriptChange}
							language='javascript'
							height='350px'
						/>
						<p className={styles.helpText}>
							Add custom JavaScript that will execute when content is displayed. Available variables: container
							(HTMLElement), items (array), config (object).
						</p>
						<div className={styles.codeExamples}>
							<details className={styles.examplesCollapsible}>
								<summary>📝 View Code Examples</summary>
								<div className={styles.examplesContent}>
									<p>
										<strong>Example 1: Add click handlers</strong>
									</p>
									<pre className={styles.codeBlock}>
										{`container.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', () => {
    alert('Button clicked!');
  });
});`}
									</pre>
									<p>
										<strong>Example 2: Log loaded items</strong>
									</p>
									<pre className={styles.codeBlock}>
										{`console.log('Loaded items:', items);
console.log('Configuration:', config);`}
									</pre>
									<p>
										<strong>Example 3: Modify content dynamically</strong>
									</p>
									<pre className={styles.codeBlock}>
										{`const contentDiv = container.querySelector('.itemContent');
if (contentDiv) {
  contentDiv.style.backgroundColor = '#f0f0f0';
}`}
									</pre>
								</div>
							</details>
						</div>
						<p className={styles.warningText}>
							⚠️ Warning: Custom JavaScript can affect page performance and security. Only use trusted code.
						</p>
					</div>

					<div className={styles.formGroup}>
						<label>Custom CSS (optional):</label>
						<CodeEditor value={props.customCSS} onChange={props.onCustomCSSChange} language='css' height='350px' />
						<p className={styles.helpText}>
							Add custom CSS styles that will be applied to the content container. Styles are scoped to this web part.
						</p>
						<div className={styles.codeExamples}>
							<details className={styles.examplesCollapsible}>
								<summary>📝 View CSS Examples</summary>
								<div className={styles.examplesContent}>
									<p>
										<strong>Example 1: Style content headings</strong>
									</p>
									<pre className={styles.codeBlock}>
										{`h1, h2, h3 {
  color: #0078d4;
  font-weight: 600;
}`}
									</pre>
									<p>
										<strong>Example 2: Custom button styles</strong>
									</p>
									<pre className={styles.codeBlock}>
										{`button {
  background-color: #0078d4;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
}`}
									</pre>
									<p>
										<strong>Example 3: Content layout</strong>
									</p>
									<pre className={styles.codeBlock}>
										{`.itemContent {
  padding: 20px;
  background-color: #f3f2f1;
  border-radius: 8px;
}`}
									</pre>
								</div>
							</details>
						</div>
						<p className={styles.warningText}>
							⚠️ Warning: Custom CSS can affect page appearance. Test your styles thoroughly.
						</p>
					</div>
				</>
			)}

			<div className={styles.buttonGroup}>
				<button onClick={props.onApply} disabled={isApplyDisabled} className={styles.primaryButton}>
					Apply
				</button>
				<button onClick={props.onCancel} className={styles.secondaryButton}>
					Cancel
				</button>
			</div>
		</div>
	);
};
