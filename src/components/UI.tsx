import React from 'react';
import { format, parseISO } from 'date-fns';
import { cn } from '../lib/utils';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Check, X } from 'lucide-react';
import AnimatedDropdown from '../../components/ui/animated-dropdown';
import { DatePicker } from '../../components/ui/date-picker';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function useDialogFocusTrap(isOpen: boolean, onClose: () => void) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!isOpen) {
      return;
    }

    const container = containerRef.current;
    if (!container) {
      return;
    }

    const previousActiveElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusableElements = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    const primaryTarget = focusableElements[0] ?? container;
    primaryTarget.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') {
        return;
      }

      const currentFocusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (currentFocusable.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }

      const firstElement = currentFocusable[0] as HTMLElement | undefined;
      const lastElement = currentFocusable[currentFocusable.length - 1] as HTMLElement | undefined;

      if (!firstElement || !lastElement) {
        event.preventDefault();
        container.focus();
        return;
      }

      if (event.shiftKey) {
        if (document.activeElement === firstElement || document.activeElement === container) {
          event.preventDefault();
          lastElement.focus();
        }
        return;
      }

      if (document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previousActiveElement?.focus();
    };
  }, [isOpen, onClose]);

  return containerRef;
}

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(({ children, className, noPadding = false, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "bg-neutral-0 border border-neutral-200 shadow-sm rounded-lg overflow-hidden transition-[transform,box-shadow,border-color,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
      !noPadding && "p-6",
      className
    )}
    {...props}
  >
    {children}
  </div>
));

Card.displayName = 'Card';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'action' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary', 
  size = 'md', 
  isLoading, 
  className, 
  children, 
  ...props 
}) => {
  const variants = {
    primary: "bg-neutral-900 text-neutral-0 shadow-[0_12px_30px_-18px_rgba(17,24,39,0.8)] hover:-translate-y-0.5 hover:shadow-[0_22px_50px_-22px_rgba(17,24,39,0.7)]",
    secondary: "bg-neutral-0 border border-neutral-200 text-neutral-700 hover:-translate-y-0.5 hover:bg-neutral-50 hover:border-neutral-300 hover:shadow-[0_16px_35px_-24px_rgba(17,24,39,0.35)]",
    ghost: "bg-transparent text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900",
    action: "bg-neutral-900 text-neutral-0 shadow-[0_16px_40px_-20px_rgba(17,24,39,0.65)] hover:-translate-y-0.5 hover:shadow-[0_22px_50px_-22px_rgba(17,24,39,0.7)]",
    danger: "bg-error-text text-neutral-0 shadow-[0_14px_35px_-22px_rgba(239,68,68,0.85)] hover:-translate-y-0.5 hover:shadow-[0_22px_45px_-22px_rgba(239,68,68,0.8)]"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base"
  };

  return (
    <button 
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md font-medium transform-gpu transition-[transform,box-shadow,background-color,border-color,color,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        variants[variant],
        sizes[size],
        className
      )}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? (
        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
      ) : null}
      {children}
    </button>
  );
};

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children?: React.ReactNode;
  className?: string;
  variant?: 'neutral' | 'success' | 'error' | 'info' | 'warning';
}

export const Badge: React.FC<BadgeProps> = ({ 
  children, 
  variant = 'neutral', 
  className,
  ...props
}) => {
  const variants = {
    neutral: "bg-neutral-100 text-neutral-600",
    success: "bg-success-bg text-success-text",
    error: "bg-error-bg text-error-text",
    info: "bg-brand-purple/10 text-brand-purple",
    warning: "bg-neutral-200 text-neutral-700"
  };

  return (
    <span 
      className={cn("px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", variants[variant], className)}
      {...props}
    >
      {children}
    </span>
  );
};

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ src, name, size = 'md', className, ...props }) => {
  const sizes = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-16 h-16 text-lg"
  };

  return (
    <div 
      className={cn("relative inline-block rounded-full overflow-hidden bg-neutral-100 border-2 border-neutral-0", sizes[size], className)}
      {...props}
    >
      {src ? (
        <img src={src} alt={name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        <div className="w-full h-full flex items-center justify-center font-bold text-neutral-500">
          {name.charAt(0)}
        </div>
      )}
    </div>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}> = ({ title, description, action, className }) => (
  <div className={cn("rounded-3xl border border-dashed border-neutral-200 bg-neutral-0 px-6 py-12 text-center", className)}>
    <h3 className="text-lg font-bold text-neutral-900">{title}</h3>
    <p className="mx-auto mt-2 max-w-md text-sm text-neutral-500">{description}</p>
    {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
  </div>
);

export const TextInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn("input-field", className)}
      {...props}
    />
  ),
);

TextInput.displayName = 'TextInput';

interface DateInputProps {
  value?: string | null;
  onValueChange?: (value: string) => void;
  className?: string;
  placeholder?: string;
}

export function DateInput({ value, onValueChange, className, placeholder = 'Pick a date' }: DateInputProps) {
  const parsedDate = React.useMemo(() => {
    if (!value) {
      return undefined;
    }

    const nextDate = parseISO(value);
    return Number.isNaN(nextDate.getTime()) ? undefined : nextDate;
  }, [value]);

  return (
    <DatePicker
      date={parsedDate}
      onDateChange={(nextDate) => onValueChange?.(nextDate ? format(nextDate, 'yyyy-MM-dd') : '')}
      placeholder={placeholder}
      className={cn(
        'input-field h-auto min-h-[52px] w-full justify-between rounded-2xl px-4 py-3 text-sm text-neutral-700 hover:-translate-y-0 focus-visible:border-neutral-900 focus-visible:bg-white',
        'dark:focus-visible:bg-neutral-0',
        className,
      )}
    />
  );
}

export const TextArea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn("input-field min-h-24 resize-y", className)}
      {...props}
    />
  ),
);

TextArea.displayName = 'TextArea';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, multiple, children, value, defaultValue, onChange, name, disabled, required, ...props }, ref) => {
    const options = React.useMemo(
      () =>
        React.Children.toArray(children).flatMap((child) => {
          if (!React.isValidElement(child) || child.type !== 'option') {
            return [];
          }

          const optionValue = typeof child.props.value === 'string' ? child.props.value : String(child.props.value ?? '');

          return [
            {
              value: optionValue,
              name: child.props.children,
              disabled: Boolean(child.props.disabled),
            },
          ];
        }),
      [children],
    );
    const controlledValue = multiple
      ? Array.isArray(value)
        ? value.map(String)
        : []
      : value !== undefined
        ? [String(value)]
        : [];
    const uncontrolledValue = multiple
      ? Array.isArray(defaultValue)
        ? defaultValue.map(String)
        : []
      : defaultValue !== undefined
        ? [String(defaultValue)]
        : [];
    const [internalValues, setInternalValues] = React.useState<string[]>(uncontrolledValue);
    const selectedValues = value !== undefined ? controlledValue : internalValues;

    const getOptionText = (content: React.ReactNode): string => {
      if (typeof content === 'string' || typeof content === 'number') {
        return String(content);
      }

      if (Array.isArray(content)) {
        return content.map((entry) => getOptionText(entry)).filter(Boolean).join(', ');
      }

      return '';
    };

    const selectedOptions = options.filter((option) => option.value && selectedValues.includes(option.value));
    const buttonText = multiple
      ? selectedOptions.length === 0
        ? 'Select options'
        : selectedOptions.length <= 2
          ? selectedOptions.map((option) => getOptionText(option.name)).join(', ')
          : `${selectedOptions.length} selected`
      : getOptionText(selectedOptions[0]?.name) || getOptionText(options[0]?.name) || 'Select option';

    const updateValues = (nextValues: string[]) => {
      if (value === undefined) {
        setInternalValues(nextValues);
      }

      const selectedOptionsPayload = nextValues.map((selectedValue) => ({ value: selectedValue }));
      onChange?.({
        target: {
          name,
          value: nextValues[0] ?? '',
          selectedOptions: selectedOptionsPayload,
        },
        currentTarget: {
          name,
          value: nextValues[0] ?? '',
          selectedOptions: selectedOptionsPayload,
        },
      } as React.ChangeEvent<HTMLSelectElement>);
    };

    return (
      <div className="relative">
        <select
          ref={ref}
          multiple={multiple}
          name={name}
          disabled={disabled}
          required={required}
          value={multiple ? selectedValues : selectedValues[0] ?? ''}
          onChange={onChange}
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
          {...props}
        >
          {children}
        </select>
        <AnimatedDropdown
          text={buttonText}
          className="block"
          closeOnSelect={!multiple}
          selectedValues={selectedValues}
          buttonClassName={cn(
            'select-field input-field w-full',
            multiple && 'min-h-36 items-start py-3',
            className,
          )}
          panelClassName="left-0 w-full translate-x-0"
          items={options.map((option) => ({
            ...option,
            onSelect: () => {
              if (multiple) {
                const nextValues = selectedValues.includes(option.value)
                  ? selectedValues.filter((entry) => entry !== option.value)
                  : [...selectedValues, option.value];
                updateValues(nextValues);
                return;
              }

              updateValues([option.value]);
            },
          }))}
        />
      </div>
    );
  },
);

Select.displayName = 'Select';

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  ariaLabel?: string;
  className?: string;
}

export const Switch: React.FC<SwitchProps> = ({ checked, onCheckedChange, ariaLabel, className }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={() => onCheckedChange(!checked)}
    className={cn(
      "group inline-flex h-8 w-14 shrink-0 items-center rounded-full border border-transparent p-1 transition-[background-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      checked ? "bg-neutral-900 shadow-[0_12px_30px_-18px_rgba(17,24,39,0.75)]" : "bg-neutral-200 hover:bg-neutral-300",
      className,
    )}
  >
    <span
      className={cn(
        "flex h-6 w-6 items-center justify-center rounded-full bg-card text-neutral-900 shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        checked ? "translate-x-6" : "translate-x-0",
      )}
    >
      <Check className={cn("h-3.5 w-3.5 transition-opacity duration-150", checked ? "opacity-100" : "opacity-0")} />
    </span>
  </button>
);

export const PageTransition: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.995 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.995 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Modal: React.FC<ModalProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  footer,
  size = 'md'
}) => {
  const reduceMotion = useReducedMotion();
  const dialogRef = useDialogFocusTrap(isOpen, onClose);
  const sizes = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl"
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={reduceMotion ? {} : { opacity: 1 }}
            exit={reduceMotion ? {} : { opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          />
          <div className="fixed inset-0 z-[51] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-title"
              tabIndex={-1}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.95, y: 20 }}
              animate={reduceMotion ? {} : { opacity: 1, scale: 1, y: 0 }}
              exit={reduceMotion ? {} : { opacity: 0, scale: 0.95, y: 20 }}
              className={cn(
                "w-full bg-neutral-0 rounded-2xl shadow-2xl overflow-hidden pointer-events-auto flex flex-col max-h-[90vh]",
                sizes[size]
              )}
            >
              <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
                <h3 id="modal-title" className="text-lg font-bold">{title}</h3>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 hover:bg-neutral-100 rounded-full transition-colors"
                  aria-label={`Close ${title}`}
                >
                  <X className="w-5 h-5 text-neutral-400" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto flex-1">
                {children}
              </div>
              {footer && (
                <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-100 flex justify-end gap-3">
                  {footer}
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

interface DropdownProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: 'left' | 'right';
}

const DropdownCloseContext = React.createContext<(() => void) | null>(null);

export const Dropdown: React.FC<DropdownProps> = ({ trigger, children, align = 'right' }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <AnimatedDropdown
      trigger={trigger}
      align={align === 'right' ? 'right' : 'left'}
      open={isOpen}
      onOpenChange={setIsOpen}
      panelClassName={cn('w-56 py-2', align === 'right' ? 'right-0' : 'left-0')}
    >
      <DropdownCloseContext.Provider value={() => setIsOpen(false)}>
        {children}
      </DropdownCloseContext.Provider>
    </AnimatedDropdown>
  );
};

export const DropdownItem: React.FC<{ 
  onClick?: () => void; 
  children: React.ReactNode; 
  variant?: 'default' | 'danger';
  icon?: React.ReactNode;
}> = ({ onClick, children, variant = 'default', icon }) => {
  const closeDropdown = React.useContext(DropdownCloseContext);

  return (
    <button
      type="button"
      onClick={() => {
        onClick?.();
        closeDropdown?.();
      }}
      className={cn(
        'flex w-full items-center gap-3 rounded-[1rem] px-4 py-2.5 text-sm transition-colors',
        variant === 'danger' ? 'text-error-text hover:bg-error-bg/80' : 'text-neutral-700 hover:bg-neutral-100/90',
      )}
    >
      {icon ? <span className="h-4 w-4 opacity-70">{icon}</span> : null}
      {children}
    </button>
  );
};
