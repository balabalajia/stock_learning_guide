#!/bin/bash
# 智能扫描第2-7天学习文件中的所有emoji符号
# 使用Unicode范围匹配，无需穷举
# 使用方法：./find_emojis.sh

# 定义要处理的文件路径
FILE_DIR="/Users/liuxiaxin/Desktop/WORK/pythons/xhs_finance/new_framework"
OUTPUT_FILE="emoji_list.txt"
TEMP_FILE="temp_emojis.txt"

echo "开始智能扫描第1-7天学习文件中的emoji符号..."
echo "使用Unicode范围匹配，无需穷举所有emoji"
echo "结果将保存到: $OUTPUT_FILE"
echo ""

# 清空临时文件
> "$TEMP_FILE"

# 扫描每个文件并提取emoji
for file in "$FILE_DIR"/第[1-7]天学习内容*.md; do
    if [ -f "$file" ]; then
        filename=$(basename "$file")
        echo "正在扫描: $filename"
        
        # 使用Python来精确匹配emoji Unicode范围
        python3 -c "
import re
import sys

# 读取文件内容
with open('$file', 'r', encoding='utf-8') as f:
    content = f.read()

# 定义emoji的Unicode范围
emoji_pattern = re.compile(
    '['  
    '\U0001F600-\U0001F64F'  # 表情符号
    '\U0001F300-\U0001F5FF'  # 符号和象形文字
    '\U0001F680-\U0001F6FF'  # 交通和地图符号
    '\U0001F1E0-\U0001F1FF'  # 国旗
    '\U00002600-\U000026FF'  # 杂项符号
    '\U00002700-\U000027BF'  # 装饰符号
    '\U0001F900-\U0001F9FF'  # 补充符号和象形文字
    '\U0001F018-\U0001F270'  # 各种技术符号
    '\U0001F000-\U0001F02F'  # 麻将牌
    '\U0001F0A0-\U0001F0FF'  # 扑克牌
    '\U0001F100-\U0001F64F'  # 封闭字母数字补充
    '\U0001F170-\U0001F251'  # 封闭字母数字补充
    '\U00002190-\U000021FF'  # 箭头
    '\U00002000-\U0000206F'  # 一般标点符号
    '\U0000FE00-\U0000FE0F'  # 变体选择器
    '\U0000200D'             # 零宽连接符
    ']+'
)

# 查找所有emoji
emojis = emoji_pattern.findall(content)
for emoji in emojis:
    print(emoji)
" >> "$TEMP_FILE"
        
    fi
done

# 处理结果
if [ -f "$TEMP_FILE" ] && [ -s "$TEMP_FILE" ]; then
    # 去重并排序
    sort "$TEMP_FILE" | uniq > "$OUTPUT_FILE"
    rm "$TEMP_FILE"
    
    echo ""
    echo "=== 发现的emoji符号列表 ==="
    cat "$OUTPUT_FILE"
    
    echo ""
    echo "总共发现 $(wc -l < "$OUTPUT_FILE" | tr -d ' ') 个不同的emoji符号"
    echo "完整列表已保存到: $OUTPUT_FILE"
    
    echo ""
    echo "=== 生成清理脚本 ==="
    
    # 自动生成清理脚本
    echo "#!/bin/bash" > auto_clean_emojis.sh
    echo "# 自动生成的emoji清理脚本" >> auto_clean_emojis.sh
    echo "# 保留⭐符号" >> auto_clean_emojis.sh
    echo "" >> auto_clean_emojis.sh
    echo "FILE_DIR=\"/Users/liuxiaxin/Desktop/WORK/pythons/xhs_finance/new_framework\"" >> auto_clean_emojis.sh
    echo "" >> auto_clean_emojis.sh
    echo "echo \"开始清理emoji符号（保留⭐）...\"" >> auto_clean_emojis.sh
    echo "" >> auto_clean_emojis.sh
    
    # 为每个emoji生成sed命令（除了⭐）
    while IFS= read -r emoji; do
        if [ "$emoji" != "⭐" ]; then
            echo "find \"\\$FILE_DIR\" -name \"第[2-7]天学习内容*.md\" -exec sed -i '' 's/$emoji//g' {} \\;" >> auto_clean_emojis.sh
        fi
    done < "$OUTPUT_FILE"
    
    echo "" >> auto_clean_emojis.sh
    echo "echo \"清理完成！\"" >> auto_clean_emojis.sh
    
    chmod +x auto_clean_emojis.sh
    echo "已生成自动清理脚本: auto_clean_emojis.sh"
    echo "运行 ./auto_clean_emojis.sh 即可清理所有emoji（保留⭐）"
    
else
    echo "未发现任何emoji符号"
    [ -f "$TEMP_FILE" ] && rm "$TEMP_FILE"
fi

echo ""
echo "扫描完成！"