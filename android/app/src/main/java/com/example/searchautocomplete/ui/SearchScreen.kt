package com.example.searchautocomplete.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

// README의 기능 요구 사항을 이 화면에 구현해요.
@Composable
fun SearchScreen(modifier: Modifier = Modifier) {
    Text(
        text = "검색 자동완성",
        style = MaterialTheme.typography.headlineSmall,
        modifier = modifier,
    )
}
