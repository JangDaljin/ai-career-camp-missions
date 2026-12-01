# iOS 미션: 검색 자동완성 화면

검색창에 글자를 입력하면 추천 검색어 목록을 보여 주는 화면을 만들어요.

## 목차

1. 시작하기
2. 기술 조건
3. 제공하는 저장소
4. 기능 요구 사항
5. 진행 방식
6. AI 도구 사용 규칙

## 1. 시작하기

최신 Xcode로 SearchAutocomplete.xcodeproj를 열고 iPhone 시뮬레이터에서 실행해요.

테스트는 Xcode에서 Command+U를 눌러 실행해요.

| 경로 | 내용 |
| --- | --- |
| SearchAutocomplete/SearchView.swift | 구현을 시작할 화면 |
| SearchAutocomplete/Data | 제공하는 저장소 코드 |
| SearchAutocomplete/Data/suggestions.json | 추천 검색어 데이터 |

저장소는 이렇게 만들어요.

    let repository: SuggestionRepository = try FakeSuggestionRepository()

인자 없이 만들면 앱 번들의 suggestions.json을 읽어요.
테스트에서는 init(data:)로 JSON 데이터를 직접 넘길 수도 있어요.

## 2. 기술 조건

평가는 자동완성 화면을 어떻게 구현했는지로 해요.
화면을 멋지게 꾸미거나 라이브러리를 더 붙여도 가점은 없어요.
화면은 기능을 알아볼 수 있을 정도면 충분해요.

- 언어는 Swift를 써요.
- 뼈대는 SwiftUI로 되어 있어요.
- UIKit이 익숙하면 바꿔도 되지만, 제공하는 저장소는 그대로 써요.
- iOS가 제공하는 검색창(SwiftUI searchable, UISearchController 같은 것)은 써도 돼요.
- 자동완성 기능을 통째로 제공하는 라이브러리는 쓰지 않아요.

## 3. 제공하는 저장소

서버 대신 Data 폴더의 가짜 저장소를 써요.
가짜 저장소는 실제 서버와 같은 규칙으로 응답해요.
나중에 실제 서버를 호출하는 저장소로 바꿀 예정이에요.

    nonisolated protocol SuggestionRepository: Sendable {
        func search(query: String, limit: Int) async throws -> SuggestionsResponse
    }

| 매개변수 | 필수 | 설명 |
| --- | --- | --- |
| query | 예 | 검색어 |
| limit | 아니요 | 돌려받을 최대 항목 수, 1부터 50까지, 기본값 10 |

limit 없이 search(query:)로 부르면 10개까지 돌려줘요.

검색어를 포함하는 항목을 돌려주고, 검색어로 시작하는 항목이 앞에 와요.
영문은 대소문자를 구분하지 않아요.

성공하면 SuggestionsResponse를 돌려줘요.
실패하면 SuggestionAPIError를 던져요.
에러의 code와 message는 실제 서버의 에러 응답과 같아요.

실제 서버는 아래 형식으로 응답할 예정이에요.

    GET /api/suggestions?q=검색어&limit=10

    {
      "query": "서울",
      "items": [
        { "id": "1", "text": "서울 맛집" },
        { "id": "2", "text": "서울 카페" }
      ]
    }

    {
      "error": {
        "code": "INVALID_QUERY",
        "message": "검색어를 입력해 주세요."
      }
    }

## 4. 기능 요구 사항

1. 검색창에 글자를 입력하면 추천 검색어 목록이 나타나요.
2. 추천 항목에서 검색어와 일치하는 부분을 강조해요.
3. 항목을 누르거나 키보드의 검색 버튼을 누르면, 선택한 검색어를 보여 주는 결과 화면으로 이동해요.
4. 추천 검색어를 불러오는 중이거나, 결과가 없거나, 에러가 나면 사용자가 알 수 있어야 해요.
5. 무엇을 테스트할지 직접 정해서 테스트 코드를 작성해요.

## 5. 진행 방식

1. 이 브랜치의 코드를 git clone으로 내려받아 작업해요.
2. 리뷰는 화면 공유로 하고, 본인 컴퓨터에서 실행해 보여 주며 코드를 같이 봐요.

실제 서비스로 출시한다고 생각하고 만들어요.
요구 사항에 적히지 않은 부분은 직접 판단해요.

Data 폴더의 코드와 데이터는 고치지 않아요.

다 못 끝내도 리뷰는 진행해요.
못 한 부분과 그 이유를 설명하면 그것도 평가에 들어가요.

## 6. AI 도구 사용 규칙

AI 코딩 도구는 자유롭게 써도 돼요.

대신 작성한 코드는 모두 본인이 설명할 수 있어야 해요.
리뷰 세션에서 이런 질문을 해요.

- 이 줄을 지우면 어떤 문제가 생기나요?
- 이 방법 말고 어떤 방법이 있었고, 왜 이걸 골랐나요?
- 요구 사항이 이렇게 바뀌면 어디를 고쳐야 하나요?

설명하지 못하는 코드는 구현하지 않은 것으로 봐요.
