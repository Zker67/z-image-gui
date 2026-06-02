# AI 技能教学：如何使用 Pollinations.ai 进行免费文本生成

**说明**：这是一份教学提示词（Tutorial Prompt）。请阅读以下内容，学习如何通过最简单的 HTTP GET 请求来调用免费的文本生成服务。

---

## 核心技能：使用 URL 直接提问

你现在拥有通过 Pollinations.ai 获取文本回复的能力。不再需要复杂的 API 配置或密钥，只需构造一个特定格式的 URL 并读取返回的网页内容即可。

### 1. 基本调用格式

**请求方式**：`GET` (直接访问 URL)
**URL 结构**：
```
https://text.pollinations.ai/{你的问题或提示词}
```

**示例**：
如果你想问“天空为什么是蓝色的？”，生成的 URL 为：
`https://text.pollinations.ai/天空为什么是蓝色的？`

### 2. 避免缓存（强制刷新结果）

**问题**：该服务可能会缓存相同问题的答案。如果你问同一个问题两次，可能会得到一模一样的回复。
**解决方案**：在你的提示词（Prompt）末尾添加一个随机数或时间戳。这会让服务器认为这是一个新的请求，从而生成全新的回答。

**改进后的 URL 结构**：
```
https://text.pollinations.ai/{你的问题} {随机数}
```

**代码逻辑示例**：
1. 准备基础提示词：`Write a poem about coding`
2. 生成随机后缀：`12345` (或其他随机字符串)
3. 拼接并 URL 编码：`Write%20a%20poem%20about%20coding%2012345`
4. 最终请求：`https://text.pollinations.ai/Write%20a%20poem%20about%20coding%2012345`

### 3. 实现指南 (Python 示例)

```python
import requests
import random
import urllib.parse

def ask_pollinations(prompt):1
    # 1. 添加随机数以避免缓存
    random_suffix = random.randint(1000, 9999)
    full_prompt = f"{prompt} [Random Seed: {random_suffix}]"
    
    # 2. 对提示词进行 URL 编码
    
    encoded_prompt = urllib.parse.quote(full_prompt)
    
    # 3. 构造完整 URL
    url = f"https://text.pollinations.ai/{encoded_prompt}"
    
    # 4. 发起请求 (获取纯文本结果)
    response = requests.get(url)
    
    return response.text

# 使用示例
print(ask_pollinations("解释一下量子纠缠"))
```

## 总结

当你需要调用 LLM 但不想配置 API Key 或模型参数时，请直接访问 `https://text.pollinations.ai/` 加上你的问题。记得带上随机数！
