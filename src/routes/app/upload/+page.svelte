<!-- src/routes/upload/+page.svelte -->
<script lang="ts">
  import { preventDefault } from 'svelte/legacy';

    let files: FileList | null = $state(null);
    let uploading = $state(false);
    let uploadProgress = $state(0);
    let uploadError: unknown = $state(null);
    let uploadSuccess = $state(false);
  
    async function handleSubmit() {
      uploadError = null;
      uploading = true;
      uploadProgress = 0;
      uploadSuccess = false;
  
      try {
        const formData = new FormData();
        
        // Append each selected file to FormData
        if (files) {
          for (let i = 0; i < files.length; i++) {
            formData.append('files', files[i]);
          }
        }
  
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
  
        if (!response.ok) {
          throw new Error('Upload failed');
        }
  
        const result = await response.json();
        uploadSuccess = true;
      } catch (error) {
        uploadError = error;
      } finally {
        uploading = false;
      }
    }
  
    let isValidFileType = $derived(files && Array.from(files as FileList).every((file: File) => 
      ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'].includes(file.type)
    ));
  </script>
  
  <div class="upload-container">
    <form onsubmit={preventDefault(handleSubmit)}>
      <div class="file-input-wrapper">
        <label for="file-upload">Choose files</label>
        <input
          id="file-upload"
          type="file"
          bind:files
          multiple
          accept=".jpg,.jpeg,.png,.gif,.pdf"
        />
      </div>
  
      {#if files && files.length > 0}
        <div class="selected-files">
          <h3>Selected Files:</h3>
          <ul>
            {#each Array.from(files) as file}
              <li>
                {file.name} ({Math.round(file.size / 1024)} KB)
                {#if !['image/jpeg', 'image/png', 'image/gif', 'application/pdf'].includes(file.type)}
                  <span class="error">Invalid file type</span>
                {/if}
              </li>
            {/each}
          </ul>
        </div>
      {/if}
  
      <button 
        type="submit" 
        disabled={!files || files.length === 0 || !isValidFileType || uploading}
      >
        {#if uploading}
          Uploading...
        {:else}
          Upload Files
        {/if}
      </button>
  
      {#if uploading}
        <div class="progress-bar">
          <div class="progress" style="width: {uploadProgress}%"></div>
        </div>
        <p>Upload Progress: {uploadProgress}%</p>
      {/if}
  
      {#if uploadError}
        <p class="error">Error: {uploadError}</p>
      {/if}
  
      {#if uploadSuccess}
        <p class="success">Files uploaded successfully!</p>
      {/if}
    </form> 
  </div>
  
  <style>
    .upload-container {
      max-width: 600px;
      margin: 2rem auto;
      padding: 1rem;
    }
  
    .file-input-wrapper {
      margin-bottom: 1rem;
    }
  
    .selected-files {
      margin: 1rem 0;
    }
  
    .selected-files ul {
      list-style: none;
      padding: 0;
    }
  
    .selected-files li {
      margin: 0.5rem 0;
    }
  
    .progress-bar {
      width: 100%;
      height: 20px;
      background-color: #f0f0f0;
      border-radius: 10px;
      overflow: hidden;
      margin: 1rem 0;
    }
  
    .progress {
      height: 100%;
      background-color: #4CAF50;
      transition: width 0.3s ease;
    }
  
    .error {
      color: #d32f2f;
    }
  
    .success {
      color: #4CAF50;
    }
  
    button {
      padding: 0.5rem 1rem;
      background-color: #4CAF50;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
  
    button:disabled {
      background-color: #cccccc;
      cursor: not-allowed;
    }
  </style>