import { useState, type ChangeEvent } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { CheckoutElementsProvider, useCheckoutElements, ContactDetailsElement, PaymentElement } from "@stripe/react-stripe-js/checkout";
import './styles/payment.css';
import Button from './button';
import Loading from "./loading";

type PaymentProps = {
  close: () => any;
}

type PaymentState = 'selection' | 'loading' | 'checkout' | null;

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PK);

export default function PaymentModal({ close }: PaymentProps) {
  const [ price, setPrice ] = useState<string>('0.00');
  const [ state, setState ] = useState<PaymentState>('selection');
  const [ clientSecret, setClientSecret ] = useState<string>('');
  const [ isLoadingCheckout, setLoadingCheckout ] = useState<boolean>(false);

  const handleClose = (event: any) => {
    event.preventDefault();
    if (event.target === event.currentTarget) {

      close();
    }
  };

  const handlePriceChange = (e: ChangeEvent<HTMLInputElement>) => {
    let parsedValue = parseFloat(e.target.value);
    let parsedPrice = parseFloat(price);
    
    if (parsedValue !== 0 && parsedValue) {
      if (parsedValue >= parsedPrice && e.target.value.length > price.length) {
        setPrice((parsedValue * 10).toFixed(2));
      } else {
        setPrice((parsedValue / 10).toFixed(2))
      }
    } else if ((parsedValue === 0 || e.target.value.trim() === '') && parsedPrice !== 0) {
      setPrice('0.00');
    }
  };

  const handleSelection = () => {
    setLoadingCheckout(true);
    const headers = {
      'Content-Type': 'application/json'
    };
    
    const body = {
      price: Math.floor(parseFloat(price) * 100)
    };

    const options: RequestInit = {
      method: 'POST',
      body: JSON.stringify(body),
      headers,
      // credentials: 'include'
    };

    fetch('http://localhost:8080/payments/start-payment', options)
      .then(res => res.text())
      .then(data => {
        setClientSecret(data);
        setState('checkout');
        setLoadingCheckout(false);
      });
  };

  return(
    <div className="modal-overlay" onClick={handleClose}>
      {state === 'selection' && (
        <div className="modal">
          <h1 className="title">PAY WHAT YOU WANT</h1>
          <input id="price-input" type='number' placeholder="0.00" value={price} onChange={handlePriceChange} />
          <div className="button-group">
            <Button onClick={() => {
              setState(null);
              close();
            }}>CANCEL</Button>
            <Button confirm onClick={handleSelection} loading={isLoadingCheckout} disabled={isLoadingCheckout}>NEXT</Button>
          </div>
        </div>
      )}
      {state === 'checkout' && (
        <CheckoutElementsProvider
          stripe={stripePromise}
          options={{
            clientSecret,
            elementsOptions: {
              fonts: [{
                cssSrc: 'https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Silkscreen:wght@400;700&display=swap'
              }],
              appearance: {
                disableAnimations: true,
                theme: 'stripe',
                variables: {
                  colorText: '#ffffff',
                  fontFamily: '"Silkscreen"',
                  fontWeightNormal: '400'
                },
                rules: {
                  '.Input': {
                    border: '0.25rem solid #ffffff',
                    borderRadius: '0.15rem',
                    backgroundColor: 'transparent'
                  },
                  '.Input:focus': {
                    borderColor: '#ffffff',
                  },
                  '.Input::placeholder': {
                    color: 'rgba(255, 255, 255, 0.5)'
                  },
                  '.Tab': {
                    backgroundColor: 'transparent',
                    borderRadius: '0.15rem',
                    border: '0.25rem solid #ffffff',
                    color: '#ffffff',
                    boxShadow: '-0.25rem 0.25rem 1px #4e4e4e'
                  },
                  '.Tab:focus': {
                    boxShadow: '#0f90cc',
                  },
                  '.Tab--selected:focus': {
                    borderColor: '#0f90cc',
                    boxShadow: '-0.25rem 0.25rem 1px #4e4e4e'
                  },
                  '.Tab--selected': {
                    borderColor: '#0f90cc',
                    boxShadow: '-0.25rem 0.25rem 1px #4e4e4e',
                    transform: 'none',
                  },
                  /**
                   * NOTE for anyone looking at this to implement themselves,
                   * I couldn't get the buttons to opperate in the same way
                   * for the stripe stuff. If they ever support `transform` in
                   * the rules, change this to include the transformation from
                   * the `.button` class
                   */
                  '.Tab:active': {
                    borderColor: '#0f90cc',
                    boxShadow: 'none'
                  },
                  '.TabIcon': {
                    fill: '#ffffff'
                  },
                  '.TabIcon--selected': {
                    fill: '#0f90cc'
                  },
                  '.TabLabel': {
                    fontWeight: '400'
                  },
                  '.TabLabel--selected': {
                    color: '#0f90cc'
                  },
                  '.CheckboxInput--checked': {
                    backgroundColor: '#0f90cc',
                    borderColor: '#0f90cc'
                  },
                  '.Block': {
                    backgroundColor: 'transparent',
                    border: '0.25rem solid #ffffff',
                    borderRadius: '0.15rem'
                  },
                  '.PickerItem': {
                    backgroundColor: 'transparent',
                    border: '0.25rem solid #ffffff',
                    borderRadius: '0.15rem',
                    boxShadow: '-0.25rem 0.25rem 1px #4e4e4e'
                  },
                  '.PickerItem:hover': {
                    backgroundColor: 'transparent'
                  },
                  '.PickerItem:focus': {
                    borderColor: '#0f90cc',
                    boxShadow: 'none'
                  }
                }
              }
            }
          }}
        >
          <Checkout free={parseFloat(price) === 0} cancel={() => {
            setState(null);
            close();
          }} />
        </CheckoutElementsProvider>
      )}
    </div>
  )
}

type CheckoutProps = {
  cancel: () => any,
  free: boolean
}

function Checkout({ cancel, free }: CheckoutProps) {
  const [ isSubmitting, setIsSubmitting ] = useState<boolean>(false);

  const checkoutState = useCheckoutElements();

  if (checkoutState.type === 'loading') {
    return (
      <div className="modal"><Loading /></div>
    )
  }

  if (checkoutState.type === 'error') {
    console.error(checkoutState.error.message);
    return (
      <div className="modal">Error: {checkoutState.error.message}</div>
    )
  }

  const handlePayment = async () => {
    console.log('Submitting!');

    const { checkout } = checkoutState;
    setIsSubmitting(true);

    

    const confirmResult = await checkout.confirm();

    if (confirmResult.type === 'error') {
      console.error(confirmResult.error.message);
    }

    setIsSubmitting(false)
  }

  return (
    <form className="modal">
      <h4>CONTACT INFORMATION</h4>
      <ContactDetailsElement />
      {!free && (
        <>
          <h4>PAYMENT INFORMATION</h4>
          <PaymentElement id="payment-element" options={{
            layout: {
              type: 'tabs',
              defaultCollapsed: true
            }
          }} />
        </>
      )}
      <div className="button-group">
        <Button onClick={cancel}>Cancel</Button>
        <Button confirm disabled={!checkoutState.checkout.canConfirm || isSubmitting} submit onClick={handlePayment} loading={isSubmitting}>
          {checkoutState.checkout.total.total.amount !== '$0.00' ? `PAY NOW` : `CONFIRM`}
        </Button>
      </div>
    </form>
  );
}