#!/usr/bin/env python3
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import argparse
import os

def analyze(manifest_path, output_dir):
    os.makedirs(output_dir, exist_ok=True)
    
    # Set font
    plt.rcParams['font.family'] = ['Noto Sans CJK SC']
    plt.rcParams['axes.unicode_minus'] = False
    sns.set_theme(style="whitegrid", font='Noto Sans CJK SC')

    df = pd.read_csv(manifest_path)
    df['sizeMB'] = df['sizeBytes'] / (1024 * 1024)

    # 1. Histplot
    plt.figure(figsize=(12, 6))
    sns.histplot(df['sizeMB'], bins=20, kde=True, color='skyblue')
    plt.title('Video Size Distribution', fontsize=15)
    plt.xlabel('Size (MB)', fontsize=12)
    plt.ylabel('Count', fontsize=12)
    plt.savefig(os.path.join(output_dir, 'size_hist.png'), dpi=300, bbox_inches='tight')
    plt.close()

    # 2. Boxplot
    plt.figure(figsize=(10, 4))
    sns.boxplot(x=df['sizeMB'], color='lightgreen')
    plt.title('Video Size Boxplot', fontsize=15)
    plt.xlabel('Size (MB)', fontsize=12)
    plt.savefig(os.path.join(output_dir, 'size_box.png'), dpi=300, bbox_inches='tight')
    plt.close()

    # Summary
    stats = df['sizeMB'].describe()
    summary_path = os.path.join(output_dir, 'analysis_summary.txt')
    with open(summary_path, 'w') as f:
        f.write("Video Size Analysis Summary\n")
        f.write("===========================\n")
        f.write(f"Total Videos: {len(df)}\n")
        f.write(f"Mean Size: {stats['mean']:.2f} MB\n")
        f.write(f"Median Size: {stats['50%']:.2f} MB\n")
        f.write(f"Min Size: {stats['min']:.2f} MB\n")
        f.write(f"Max Size: {stats['max']:.2f} MB\n")
    
    print(f"Analysis complete. Results saved to {output_dir}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest", required=True)
    parser.add_argument("--output", default="/home/ubuntu/analysis_results")
    args = parser.parse_args()
    analyze(args.manifest, args.output)
