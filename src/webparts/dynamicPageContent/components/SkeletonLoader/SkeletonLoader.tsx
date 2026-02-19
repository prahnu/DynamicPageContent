import * as React from 'react';
import styles from './SkeletonLoader.module.scss';

export interface ISkeletonLoaderProps {
	itemCount?: number;
}

export const SkeletonLoader: React.FC<ISkeletonLoaderProps> = ({ itemCount = 1 }) => {
	return (
		<div className={styles.skeletonContainer}>
			{Array.from({ length: itemCount }).map((_, index) => (
				<div key={index} className={styles.skeletonCard}>
					<div className={styles.skeletonHeader}>
						<div className={styles.skeletonTitle}></div>
						<div className={styles.skeletonSubtitle}></div>
					</div>
					<div className={styles.skeletonContent}>
						<div className={styles.skeletonLine}></div>
						<div className={styles.skeletonLine}></div>
						<div className={styles.skeletonLine} style={{ width: '80%' }}></div>
						<div className={styles.skeletonLine} style={{ width: '90%' }}></div>
					</div>
					<div className={styles.skeletonFooter}>
						<div className={styles.skeletonButton}></div>
					</div>
				</div>
			))}
		</div>
	);
};
