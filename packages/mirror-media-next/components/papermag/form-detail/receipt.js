import { useEffect, useMemo, useState } from 'react'
import styled, { keyframes } from 'styled-components'

import { RECEIPT_OPTION } from '../../../constants/papermag'

import CustomDropdown from './custom-dropdown'
import FormInput from './form-input'
import RadioInput from './radio-input'

const shakeAnimation = keyframes`
  0%, 100% {
    transform: translateX(0);
  }
  10%, 30%, 50%, 70%, 90% {
    transform: translateX(-6px);
  }
  20%, 40%, 60%, 80% {
    transform: translateX(6px);
  }
`

const Wrapper = styled.div`
  margin-top: 48px;
  width: 100%;
`
const Title = styled.h2`
  color: rgba(0, 0, 0, 0.87);
  font-size: 24px;
  font-weight: 500;
`
const Note = styled.p`
  color: rgba(0, 0, 0, 0.5);
  font-size: 14px;
  font-weight: 400;
  margin-top: 8px;
`

const Warning = styled.p`
  color: #e51731;
  font-size: 14px;
  font-weight: 400;
  margin-top: 8px;
  animation: ${shakeAnimation} 0.3s ease-in-out;
`

/** @typedef {import('../../../constants/papermag').ReceiptOptionEnum} ReceiptOptionEnum */

/**
 * @typedef DonateOption
 * @property {string} name
 * @property {number} code
 */

/**
 * @typedef CarrierOption
 * @property {number} id
 * @property {string} name
 */

/**
 * @typedef OtherOption
 * @property {string} 抬頭
 * @property {string} 統一發票
 */

/**
 * @typedef {DonateOption | CarrierOption | OtherOption | string} ReceiptData
 *
 * @typedef Data
 * @property {string} name
 * @property {ReceiptData} value
 */

/**
 * @typedef Props
 * @property {ReceiptOptionEnum} receiptOption
 * @property {(value: ReceiptOptionEnum) => void} setReceiptOption
 * @property {boolean} showWarning
 * @property {(value: Data | {}) => void} onReceiptDataChange
 *
 * @param {Props} props
 * @returns {React.ReactNode}
 */
export default function Receipt({
  receiptOption,
  setReceiptOption,
  showWarning,
  onReceiptDataChange,
}) {
  /** @param {ReceiptOptionEnum} option */
  const handleRadioChange = (option) => {
    if (
      receiptOption === RECEIPT_OPTION.DONATE ||
      receiptOption === RECEIPT_OPTION.TRIPPLE
    ) {
      setSelectedInvoiceCarrierOption(null)
    }
    if (
      receiptOption === RECEIPT_OPTION.WITH_CARRIER ||
      receiptOption === RECEIPT_OPTION.TRIPPLE
    ) {
      setSelectedDonateOption(null)
    }
    setReceiptOption(option)
    setShowDetails(true)
  }

  /** @type {DonateOption[]} */
  const donateOptions = [
    {
      name: '財團法人台灣兒童暨家庭扶助基金會',
      code: 8585,
    },
    {
      name: '財團法人創世社會福利基金會',
      code: 919,
    },
    {
      name: '財團法人台灣癌症基金會',
      code: 1799,
    },
    {
      name: '財團法人伊甸社會福利基金會',
      code: 25585,
    },
    {
      name: '財團法人門諾社會福利慈善事業基金會',
      code: 5260,
    },
  ]

  /** @type {CarrierOption[]} */
  const invoiceWithCarrierOptions = [
    { id: 0, name: '手機條碼' },
    { id: 1, name: '自然人憑證' },
    { id: 2, name: '電子發票載具' },
  ]

  const [showDetails, setShowDetails] = useState(false)

  const [selectedDonateOption, setSelectedDonateOption] = useState(
    /** @type {DonateOption | null}*/ (null)
  )
  const [selectedInvoiceCarrierOption, setSelectedInvoiceCarrierOption] =
    useState(/** @type {CarrierOption | null} */ (null))

  const [barcodeValue, setBarcodeValue] = useState('')
  const [certificateValue, setCertificateValue] = useState('')

  const [entityNameValue, setEntityNameValue] = useState('')
  const [taxIdNumberValue, setTaxIdNumberValue] = useState('')

  /** @param {DonateOption} option */
  const handleDonateOptionSelect = (option) => {
    setSelectedDonateOption(option)
  }

  /** @param {CarrierOption} option */
  const handleInvoiceCarrierOptionSelect = (option) => {
    setSelectedInvoiceCarrierOption(option)
  }

  /** @param {import('react').ChangeEvent<HTMLInputElement>} event */
  const handleBarcodeChange = (event) => {
    setBarcodeValue(event.target.value)
  }

  /** @param {import('react').ChangeEvent<HTMLInputElement>} event */
  const handleCertificateChange = (event) => {
    setCertificateValue(event.target.value)
  }

  /** @param {import('react').ChangeEvent<HTMLInputElement>} event */
  const handleEntityNameChange = (event) => {
    setEntityNameValue(event.target.value)
  }

  /** @param {import('react').ChangeEvent<HTMLInputElement>} event */
  const handleTaxIdNumberChange = (event) => {
    setTaxIdNumberValue(event.target.value)
  }

  // Initialize the receipt data object using useMemo
  /** @type {Data | {}} */
  const receiptData = useMemo(() => {
    let data = {}

    if (receiptOption === RECEIPT_OPTION.DONATE) {
      data = {
        name: '捐贈發票',
        value: selectedDonateOption,
      }
    } else if (receiptOption === RECEIPT_OPTION.WITH_CARRIER) {
      if (selectedInvoiceCarrierOption?.name === '電子發票載具') {
        data = {
          name: '二聯式發票（含載具）- 電子發票載具',
          value: selectedInvoiceCarrierOption,
        }
      } else if (selectedInvoiceCarrierOption?.name === '手機條碼') {
        data = {
          name: '二聯式發票（含載具）- 手機條碼',
          value: barcodeValue,
        }
      } else if (selectedInvoiceCarrierOption?.name === '自然人憑證') {
        data = {
          name: '二聯式發票（含載具）- 自然人憑證',
          value: certificateValue,
        }
      }
    } else if (receiptOption === RECEIPT_OPTION.TRIPPLE) {
      data = {
        name: '三聯式發票',
        value: {
          抬頭: entityNameValue,
          統一編號: taxIdNumberValue,
        },
      }
    }
    return data
  }, [
    receiptOption,
    selectedDonateOption,
    selectedInvoiceCarrierOption,
    barcodeValue,
    certificateValue,
    entityNameValue,
    taxIdNumberValue,
  ])

  // Call onReceiptDataChange when receiptData changes
  useEffect(() => {
    onReceiptDataChange(receiptData)
  }, [receiptData, onReceiptDataChange])

  return (
    <Wrapper>
      <Title>電子發票</Title>
      {showWarning && <Warning>尚未選擇發票</Warning>}
      <Note>發票將於付款成功後 7 個工作天內寄達。</Note>
      <RadioInput
        value={RECEIPT_OPTION.DONATE}
        checked={receiptOption === RECEIPT_OPTION.DONATE}
        onChange={() => handleRadioChange(RECEIPT_OPTION.DONATE)}
      >
        捐贈
      </RadioInput>
      {showDetails && receiptOption === RECEIPT_OPTION.DONATE && (
        <CustomDropdown
          name="donate-option"
          options={donateOptions}
          onSelect={handleDonateOptionSelect}
          errorMessage="請選擇捐贈單位"
          required
        />
      )}
      <RadioInput
        value={RECEIPT_OPTION.WITH_CARRIER}
        checked={receiptOption === RECEIPT_OPTION.WITH_CARRIER}
        onChange={() => handleRadioChange(RECEIPT_OPTION.WITH_CARRIER)}
      >
        二聯式發票（含載具）
      </RadioInput>
      {showDetails && receiptOption === RECEIPT_OPTION.WITH_CARRIER && (
        <div>
          <CustomDropdown
            name="carrier-option"
            options={invoiceWithCarrierOptions}
            onSelect={handleInvoiceCarrierOptionSelect}
            errorMessage="請選擇載具類型"
            required
          />
          {selectedInvoiceCarrierOption?.name === '手機條碼' && (
            <FormInput
              name="barcode"
              type="text"
              placeholder="斜線字元 /，後接 7 個大寫英數字或特殊符號"
              value={barcodeValue}
              onChange={handleBarcodeChange}
              errorMessage="請輸入有效的手機條碼"
              required
              pattern="/[0-9A-Z.\-+]{7}" //start with "/" followed by exactly 7 characters from 0-9 A-Z . - +
              style={{ marginTop: '-16px' }}
            />
          )}
          {selectedInvoiceCarrierOption?.name === '自然人憑證' && (
            <FormInput
              name="certificate"
              type="text"
              placeholder="2 個大寫英文字元，後接 14 個數字"
              value={certificateValue}
              onChange={handleCertificateChange}
              errorMessage="請輸入有效的自然人憑證"
              required
              pattern="[A-Z]{2}\d{14}" //2 uppercase English letters followed by 14 digits
              style={{ marginTop: '-16px' }}
            />
          )}
        </div>
      )}
      <RadioInput
        value={RECEIPT_OPTION.TRIPPLE}
        checked={receiptOption === RECEIPT_OPTION.TRIPPLE}
        onChange={() => handleRadioChange(RECEIPT_OPTION.TRIPPLE)}
      >
        三聯式發票
      </RadioInput>
      {showDetails && receiptOption === RECEIPT_OPTION.TRIPPLE && (
        <div>
          <FormInput
            name="entity name"
            type="text"
            placeholder="抬頭"
            value={entityNameValue}
            onChange={handleEntityNameChange}
            errorMessage="抬頭不可空白"
            required
            style={{ marginTop: '-16px' }}
          />
          <FormInput
            name="Tax ID number"
            type="text"
            placeholder="統一編號"
            value={taxIdNumberValue}
            onChange={handleTaxIdNumberChange}
            errorMessage="請輸入正確的統一編號"
            required
            pattern="\d{8}" //8 numbers
            style={{ marginTop: '-16px' }}
          />
        </div>
      )}
    </Wrapper>
  )
}
