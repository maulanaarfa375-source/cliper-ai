package com.example.ui.home

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.example.data.local.ClipEntity
import com.example.data.repository.ClipRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class HomeViewModel(
    private val repository: ClipRepository
) : ViewModel() {

    val clips: StateFlow<List<ClipEntity>> = repository.allClips
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000L),
            initialValue = emptyList()
        )

    private val _selectedClip = MutableStateFlow<ClipEntity?>(null)
    val selectedClip: StateFlow<ClipEntity?> = _selectedClip.asStateFlow()

    fun openClipPreview(clip: ClipEntity) {
        _selectedClip.value = clip
    }

    fun closeClipPreview() {
        _selectedClip.value = null
    }

    fun renameClip(clip: ClipEntity, newTitle: String) {
        viewModelScope.launch {
            repository.renameClip(clip.id, newTitle)
            if (_selectedClip.value?.id == clip.id) {
                _selectedClip.value = clip.copy(title = newTitle.trim())
            }
        }
    }

    fun deleteClip(clip: ClipEntity) {
        viewModelScope.launch {
            if (_selectedClip.value?.id == clip.id) {
                _selectedClip.value = null
            }
            repository.deleteClip(clip)
        }
    }

    class Factory(private val repository: ClipRepository) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T {
            return HomeViewModel(repository) as T
        }
    }
}
