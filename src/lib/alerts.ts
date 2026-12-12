import Swal from 'sweetalert2';

const BASE_CUSTOM_CLASS = {
  popup: 'ortho-swal-popup',
  title: 'ortho-swal-title',
  htmlContainer: 'ortho-swal-html',
  confirmButton: 'ortho-swal-confirm',
  cancelButton: 'ortho-swal-cancel',
};

/**
 * Alerts the user before saving whenever one or more required columns are empty.
 */
export async function showValidationWarning(missingLabels: string[]) {
  const listHtml = missingLabels
    .map(
      (label) =>
        `<li style="text-align:left; margin: 4px 0;">• <strong>${label}</strong></li>`
    )
    .join('');

  await Swal.fire({
    icon: 'warning',
    iconColor: '#D97706',
    title: 'กรุณากรอกข้อมูลให้ครบถ้วน',
    html: `<p style="margin-bottom:8px;">พบช่องข้อมูลที่ยังว่างอยู่ กรุณาระบุข้อมูลก่อนบันทึก:</p><ul style="list-style:none; padding: 8px 14px; margin: 0 auto; max-width: 300px; background:#FEF9EC; border:1px solid #FDE68A; border-radius:10px; color:#92400E;">${listHtml}</ul>`,
    confirmButtonText: 'รับทราบ',
    confirmButtonColor: '#1F7A5C',
    customClass: BASE_CUSTOM_CLASS,
  });
}

/**
 * Displays a non-dismissible loading SweetAlert while data is being saved/updated/deleted.
 */
export function showSavingAlert(
  title: string = 'กำลังบันทึกข้อมูล...',
  text: string = 'ระบบกำลังส่งข้อมูลไปยังฐานข้อมูล กรุณารอสักครู่'
) {
  Swal.fire({
    title,
    text,
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    customClass: BASE_CUSTOM_CLASS,
    didOpen: () => {
      Swal.showLoading();
    },
  });
}

/**
 * Displays a success SweetAlert once the operation succeeds.
 */
export async function showSuccessAlert(title: string, text?: string) {
  await Swal.fire({
    icon: 'success',
    iconColor: '#1F7A5C',
    title,
    text,
    confirmButtonText: 'ตกลง',
    confirmButtonColor: '#1F7A5C',
    timer: 2600,
    timerProgressBar: true,
    customClass: BASE_CUSTOM_CLASS,
  });
}

/**
 * Displays an error SweetAlert when saving/updating/deleting fails.
 */
export async function showErrorAlert(title: string, text: string) {
  await Swal.fire({
    icon: 'error',
    iconColor: '#BE123C',
    title,
    text,
    confirmButtonText: 'ปิด',
    confirmButtonColor: '#1F7A5C',
    customClass: BASE_CUSTOM_CLASS,
  });
}

/**
 * Prompts confirmation before deleting an answer or thread.
 */
export async function showDeleteConfirm(title: string, text: string): Promise<boolean> {
  const result = await Swal.fire({
    icon: 'warning',
    iconColor: '#D97706',
    title,
    text,
    showCancelButton: true,
    confirmButtonText: 'ยืนยันการลบ',
    cancelButtonText: 'ยกเลิก',
    confirmButtonColor: '#BE123C',
    cancelButtonColor: '#64748B',
    reverseButtons: true,
    customClass: BASE_CUSTOM_CLASS,
  });

  return result.isConfirmed;
}

/**
 * Subtle toast feedback for non-destructive utility actions (e.g. Copy SQL).
 */
export async function showToast(title: string) {
  await Swal.fire({
    toast: true,
    position: 'top-end',
    icon: 'success',
    iconColor: '#1F7A5C',
    title,
    showConfirmButton: false,
    timer: 2000,
    timerProgressBar: true,
    customClass: BASE_CUSTOM_CLASS,
  });
}
