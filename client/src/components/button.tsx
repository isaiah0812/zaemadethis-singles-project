import type React from "react";

interface ButtonProps {
  onClick: () => any;
  confirm?: boolean;
  disabled?: boolean;
  submit?: boolean;
  children: React.ReactNode
}

export default function Button({ onClick, confirm = false, disabled = false, children, submit = false }: ButtonProps) {
  const classes = ['button'];
  
  if (confirm) {
    classes.push('confirm');
  }
  return (
    <button onClick={onClick} className={classes.join(' ')} disabled={disabled} type={submit ? "submit" : undefined}>{children}</button>
  )
} 