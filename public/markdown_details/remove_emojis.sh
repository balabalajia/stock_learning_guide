#!/bin/bash
# 批量去除第2-7天学习文件中的emoji符号（保留⭐）
# 使用方法：./remove_emojis.sh

# 定义要处理的文件路径
FILE_DIR="/Users/liuxiaxin/Desktop/WORK/pythons/xhs_finance/new_framework"
EMOJI_LIST_FILE="/Users/liuxiaxin/Desktop/WORK/pythons/xhs_finance/emoji_list.txt"

# 检查emoji列表文件是否存在
if [ ! -f "$EMOJI_LIST_FILE" ]; then
    echo "错误：找不到emoji列表文件 $EMOJI_LIST_FILE"
    exit 1
fi

echo "开始清理第2-7天学习文件中的emoji符号..."
echo "从文件读取emoji列表: $EMOJI_LIST_FILE"

# 查找第2-7天的文件并进行替换
find "$FILE_DIR" -name "第[2-7]天学习内容*.md" -type f | while read -r file; do
    echo "处理文件: $file"
    
    # 读取emoji列表文件，逐个替换（保留⭐）
    while IFS= read -r emoji; do
        # 跳过空行和⭐符号
        if [ -n "$emoji" ] && [ "$emoji" != "⭐" ]; then
            # 使用sed替换emoji
            sed -i '' "s/$emoji//g" "$file"
        fi
    done < "$EMOJI_LIST_FILE"
done

echo "✅ 所有第2-7天学习文件的emoji符号已清理完成（保留了⭐符号）"
echo "处理的文件包括："
find "$FILE_DIR" -name "第[2-7]天学习内容*.md" -exec basename {} \;

echo ""
echo "如需再次运行此脚本，请执行：./remove_emojis.sh"
