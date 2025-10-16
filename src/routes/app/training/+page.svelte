<script lang="ts">
	import { enhance } from '$app/forms';

	let fullname = $state('');
	let email = $state('');
	let success = $state(false);
</script>

<h1>Contact Form</h1>

{#if success}
	<p class="success">Thank you for submitting the form!</p>
{/if}

<form method="POST" use:enhance={() => {
	return ({ result }) => {
		if (result.type === 'success') {
			success = true;
			fullname = '';
			email = '';
		}
	};
}}>
	<div>
		<label for="fullname">Full Name:</label>
		<input type="text" id="fullname" name="fullname" bind:value={fullname} required />
	</div>
	<div>
		<label for="email">Email:</label>
		<input type="email" id="email" name="email" bind:value={email} required />
	</div>
	<button type="submit">Submit</button>
</form>

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		max-width: 300px;
	}
	.success {
		color: green;
		font-weight: bold;
	}
</style>