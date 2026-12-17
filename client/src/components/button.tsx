import type React from "react";
import Loading from "./loading";

interface ButtonProps {
  onClick: () => any;
  confirm?: boolean;
  disabled?: boolean;
  submit?: boolean;
  loading?: boolean;
  children: React.ReactNode;
}

export default function Button({ onClick, confirm = false, disabled = false, children, submit = false, loading = false }: ButtonProps) {
  const classes = ['button'];
  
  if (confirm) {
    classes.push('confirm');
  }
  return (
    <button onClick={onClick} className={classes.join(' ')} disabled={disabled} type={submit ? "submit" : undefined} style={{ position: 'relative' }}>
      {!loading && children}
      {loading && <Loading />}
    </button>
  )
}