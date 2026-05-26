import Swal from "sweetalert2";

export const showSuccess = (title: string, text?: string) => {
  return Swal.fire({
    icon: "success",
    title: title,
    text: text,
    showConfirmButton: false,
    timer: 2000,
    timerProgressBar: true,
    background: "#fff",
    color: "#000",
    customClass: {
      popup: "rounded-[2rem] shadow-2xl border border-gray-100",
    }
  });
};

export const showError = (title: string, text?: string) => {
  return Swal.fire({
    icon: "error",
    title: title,
    text: text,
    confirmButtonColor: "#3b82f6",
    customClass: {
      popup: "rounded-[2rem] shadow-2xl border border-gray-100",
      confirmButton: "rounded-xl px-8 py-3 font-bold uppercase tracking-widest text-xs",
    }
  });
};

export const showConfirm = (title: string, text?: string) => {
    return Swal.fire({
        title: title,
        text: text,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3b82f6",
        cancelButtonColor: "#f43f5e",
        confirmButtonText: "Đồng ý",
        cancelButtonText: "Hủy",
        customClass: {
            popup: "rounded-[2rem] shadow-2xl border border-gray-100",
            confirmButton: "rounded-xl px-8 py-3 font-bold uppercase tracking-widest text-xs",
            cancelButton: "rounded-xl px-8 py-3 font-bold uppercase tracking-widest text-xs",
        }
    });
};

export default Swal;
