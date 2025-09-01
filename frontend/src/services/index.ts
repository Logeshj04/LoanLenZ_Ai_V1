
// Sends files to backend for loan eligibility check
export async function checkLoanEligibilityAPI(files: {
	mortgage: File;
	ownership: File;
	paystub: File;
	property_tax: File;
}) {
	const formData = new FormData();
	formData.append('mortgage', files.mortgage);
	formData.append('ownership', files.ownership);
	formData.append('paystub', files.paystub);
	formData.append('property_tax', files.property_tax);

	const response = await fetch('http://127.0.0.1:8000/check-loan/', {
		method: 'POST',
		body: formData,
	});
	if (!response.ok) {
		throw new Error('Failed to check loan eligibility');
	}
	return response.json();
}
