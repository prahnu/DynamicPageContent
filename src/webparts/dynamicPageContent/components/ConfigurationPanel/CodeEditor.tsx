import * as React from 'react';
import Editor from 'react-simple-code-editor';
// @ts-ignore
import Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';
import styles from './CodeEditor.module.scss';

export interface ICodeEditorProps {
	value: string;
	onChange: (value: string) => void;
	language?: string;
	height?: string;
	readOnly?: boolean;
}

export const CodeEditor: React.FC<ICodeEditorProps> = (props) => {
	const [isFormatting, setIsFormatting] = React.useState(false);

	const highlight = (code: string): string => {
		try {
			return Prism.highlight(code, Prism.languages.javascript, 'javascript');
		} catch (error) {
			return code;
		}
	};

	const handleFormat = (): void => {
		setIsFormatting(true);
		try {
			// Simple formatting: fix indentation
			const lines = props.value.split('\n');
			let formatted = '';
			let indent = 0;

			lines.forEach((line) => {
				const trimmed = line.trim();

				// Decrease indent for closing brackets
				if (trimmed.match(/^[}\])]/) || trimmed.match(/^<\//)) {
					indent = Math.max(0, indent - 1);
				}

				// Add indented line
				if (trimmed) {
					formatted += '  '.repeat(indent) + trimmed + '\n';
				} else {
					formatted += '\n';
				}

				// Increase indent for opening brackets
				if (trimmed.match(/[{[(]$/) || trimmed.match(/<[^/].*[^/]>$/)) {
					indent++;
				}

				// Handle else, else if, catch, finally
				if (trimmed.match(/^(else|catch|finally)/)) {
					indent = Math.max(0, indent);
				}
			});

			props.onChange(formatted.trim());
		} catch (error) {
			console.error('Error formatting code:', error);
		} finally {
			setIsFormatting(false);
		}
	};

	return (
		<div className={styles.codeEditorContainer}>
			<div className={styles.editorToolbar}>
				<button
					type='button'
					onClick={handleFormat}
					disabled={props.readOnly || isFormatting}
					className={styles.formatButton}
					title='Format Code'>
					{isFormatting ? '⏳ Formatting...' : '✨ Format Code'}
				</button>
				<span className={styles.editorInfo}>JavaScript Editor</span>
			</div>
			<div className={styles.editorWrapper} style={{ height: props.height || '300px' }}>
				<Editor
					value={props.value}
					onValueChange={props.onChange}
					highlight={highlight}
					padding={10}
					disabled={props.readOnly}
					style={{
						fontFamily: '"Fira code", "Fira Mono", Consolas, monospace',
						fontSize: 13,
						backgroundColor: '#1e1e1e',
						color: '#d4d4d4',
						minHeight: '100%',
						overflow: 'auto',
					}}
					textareaClassName={styles.editorTextarea}
					className={styles.editorContent}
				/>
			</div>
		</div>
	);
};
