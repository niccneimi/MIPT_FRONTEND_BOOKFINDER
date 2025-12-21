import axios from 'axios';

export interface PerplexityAnalysis {
  extracted_themes: string[];
  mood: string;
  genre_hints: string[];
  keywords: string[];
}

export interface SemanticSearchResult {
  analysis: PerplexityAnalysis;
  searchQuery: string;
}

export class PerplexityService {
  private apiKey: string;
  private baseUrl = 'https://api.perplexity.ai/chat/completions';
  private model = 'sonar';

  constructor() {
    this.apiKey = process.env.PERPLEXITY_API_KEY || '';
  }

  setApiKey(key: string) {
    this.apiKey = key;
  }

  async analyzeQuery(query: string): Promise<PerplexityAnalysis> {
    
    const apiKey = this.apiKey || process.env.PERPLEXITY_API_KEY || '';
    
    if (!apiKey) {
      return this.fallbackAnalysis(query);
    }

    try {
      const response = await axios.post(
        this.baseUrl,
        {
          model: this.model,
          messages: [
            {
              role: 'system',
              content: `Ты эксперт по анализу книжных запросов для семантического поиска. Твоя задача - глубоко проанализировать запрос пользователя и извлечь максимально релевантную информацию для поиска книг.

ИНСТРУКЦИИ:
1. extracted_themes - основные темы и концепции из запроса (2-5 тем). Извлекай конкретные темы, сюжетные элементы, идеи. Например: "путешествие во времени", "любовный треугольник", "борьба за власть", "саморазвитие", "детективное расследование".

2. mood - эмоциональное настроение запроса (одно слово): романтическое, приключенческое, драматическое, философское, комедийное, трагическое, мистическое, нейтральное.

3. genre_hints - жанры и поджанры (2-4 жанра). Используй стандартные литературные жанры: фантастика, фэнтези, детектив, роман, триллер, драма, комедия, биография, научная литература и т.д.

4. keywords - ключевые слова для поиска (5-10 слов). Включай:
   - Конкретные термины из запроса
   - Синонимы основных понятий
   - Связанные концепции
   - Если упомянуто имя автора - добавь его в keywords
   - Если упомянуто название книги - добавь его в keywords
5. Самостоятельно дай предсказание названия книги по контексту запроса и помести его в book_title

ВАЖНО:
- Если в запросе упомянуто имя автора, добавь его в keywords
- Если упомянуто название книги, добавь его в keywords
- Извлекай не только явные, но и подразумеваемые темы
- keywords должны быть конкретными и поисковыми терминами

Ответь ТОЛЬКО валидным JSON без дополнительного текста:
{
  "extracted_themes": ["массив строк с темами"],
  "mood": "одно слово",
  "genre_hints": ["массив жанров"],
  "keywords": ["массив ключевых слов"]
  "book_title": "предсказание названия книги"
}`,
            },
            {
              role: 'user',
              content: `Проанализируй этот запрос для поиска книг: "${query}"`,
            },
          ],
          temperature: 0.7,
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 30000,
        }
      );

      const content = response.data.choices?.[0]?.message?.content;
      if (!content) {
        return this.fallbackAnalysis(query);
      }

      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
            return parsed;
        }
      } catch (e: any) {
      }
      return this.fallbackAnalysis(query);
    } catch (error: any) {
      return this.fallbackAnalysis(query);
    }
  }

  private fallbackAnalysis(query: string): PerplexityAnalysis {
    const words = query.toLowerCase().split(/\s+/);
    const themes: string[] = [];
    const keywords: string[] = [];
    let mood = 'нейтральное';

    if (words.some((w) => ['любовь', 'романтика', 'роман', 'романтический'].includes(w))) {
      themes.push('любовь', 'романтика');
      mood = 'романтическое';
    }
    if (words.some((w) => ['приключение', 'путешествие', 'поиск'].includes(w))) {
      themes.push('приключения');
      mood = 'приключенческое';
    }
    if (words.some((w) => ['время', 'машина', 'путешествие во времени'].includes(w))) {
      themes.push('путешествие во времени');
      keywords.push('время', 'машина времени');
    }
    if (words.some((w) => ['магия', 'волшебство', 'маг', 'школа'].includes(w))) {
      themes.push('магия', 'фэнтези');
      keywords.push('магия', 'волшебство');
    }

    return {
      extracted_themes: themes.length > 0 ? themes : words.slice(0, 5),
      mood,
      genre_hints: themes.length > 0 ? ['фантастика', 'роман'] : [],
      keywords: keywords.length > 0 ? keywords : words.slice(0, 10),
    };
  }
}

export const perplexityService = new PerplexityService();

