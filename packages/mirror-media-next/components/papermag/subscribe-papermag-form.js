import { useRef, useState } from 'react'
import { useRouter } from 'next/router'
import axios from 'axios'
import styled from 'styled-components'

import { NEWEBPAY_PAPERMAG_API_URL } from '../../config/index.mjs'
import { RECEIPT_OPTION } from '../../constants/papermag'
import { SECOND } from '../../constants/time-unit'
import { useReferrer } from '../../context/referrer'
import { generateErrorReportInfo } from '../../utils/log/error-log'
import { sendErrorLog } from '../../utils/log/send-log'
import {
  checkOrdererValues,
  checkRecipientValues,
  getPlanInfoByIdAndShouldFreight,
} from '../../utils/papermag'

import AcceptingTermsAndConditions from './form-detail/accepting-terms-and-conditions'
import ApplyDiscount from './form-detail/apply-discount'
import CheckoutBtn from './form-detail/checkout-btn'
import MerchandiseItem from './form-detail/merchandise-item'
import NewebpayForm from './form-detail/newebpay-form'
import Orderer from './form-detail/orderer'
import PurchaseInfo from './form-detail/purchase-info'
import Receipt from './form-detail/receipt'
import Recipient from './form-detail/recipient'
import Shipping from './form-detail/shipping'

const Form = styled.form`
  display: flex;
  flex-direction: column-reverse;
  justify-content: center;
  padding: 0 8px;

  ${({ theme }) => theme.breakpoint.md} {
    flex-direction: row;
  }
`

const LeftWrapper = styled.div`
  width: 100%;
  padding: 0 10px;

  ${({ theme }) => theme.breakpoint.md} {
    max-width: 500px;
    margin-right: 20px;
  }

  ${({ theme }) => theme.breakpoint.lg} {
    margin-right: 60px;
    padding: 0;
  }
`
const RightWrapper = styled.div`
  width: 100%;

  ${({ theme }) => theme.breakpoint.md} {
    max-width: 400px;
  }
`

const CARRIER_RECEIPT_NAMES = [
  '二聯式發票（含載具）- 手機條碼',
  '二聯式發票（含載具）- 自然人憑證',
  '二聯式發票（含載具）- 電子發票載具',
]

/**
 * 發票種類選了之後，明細沒填會讓後端 500，或在組 payload 時丟例外。
 * @param {ReceiptOptionEnum | null} option
 * @param {Data | null} data
 * @returns {'donate' | 'carrier' | 'triple' | null}
 */
function getInvoiceDetailError(option, data) {
  if (option === RECEIPT_OPTION.DONATE) {
    const code =
      data?.value && typeof data.value === 'object' && 'code' in data.value
        ? data.value.code
        : null
    if (code == null || code === '') return 'donate'
  }

  if (option === RECEIPT_OPTION.WITH_CARRIER) {
    if (data?.name === '二聯式發票（含載具）- 手機條碼') {
      if (
        typeof data.value !== 'string' ||
        !/^\/[0-9A-Z.\-+]{7}$/.test(data.value)
      ) {
        return 'carrier'
      }
    } else if (data?.name === '二聯式發票（含載具）- 自然人憑證') {
      if (
        typeof data.value !== 'string' ||
        !/^[A-Z]{2}\d{14}$/.test(data.value)
      ) {
        return 'carrier'
      }
    } else if (!CARRIER_RECEIPT_NAMES.includes(data?.name)) {
      return 'carrier'
    }
  }

  if (option === RECEIPT_OPTION.TRIPPLE) {
    const value = data?.value
    const title =
      value && typeof value === 'object' && '抬頭' in value
        ? String(value['抬頭'] ?? '').trim()
        : ''
    const taxId =
      value && typeof value === 'object' && '統一編號' in value
        ? String(value['統一編號'] ?? '')
        : ''
    if (!title || !/^\d{8}$/.test(taxId)) return 'triple'
  }

  return null
}

/**
 * @typedef OrderValues
 * @property {string} username
 * @property {string} cellphone
 * @property {string} phone
 * @property {string} phoneExt
 * @property {string} address
 * @property {string} email
 */

/**
 * @typedef RecipientValues
 * @property {string} username
 * @property {string} cellphone
 * @property {string} phone
 * @property {string} phoneExt
 * @property {string} address
 */

/**
 * @typedef {import('./form-detail/receipt').DonateOption} DonateOption
 * @typedef {import('./form-detail/receipt').CarrierOption} CarrierOption
 * @typedef {import('./form-detail/receipt').OtherOption} OtherOption
 * @typedef {import('./form-detail/receipt').Data} Data
 * @typedef {import('../../constants/papermag').ReceiptOptionEnum} ReceiptOptionEnum
 */

/**
 * @typedef Props
 * @property {import('../../constants/papermag').PlanEnum} plan
 *
 * @param {Props} props
 * @returns {React.ReactNode}
 */
export default function SubscribePaperMagForm({ plan }) {
  const router = useRouter()
  const getReferrer = useReferrer()
  const formMerchantIDRef = useRef(/** @type {HTMLInputElement} */ (null))
  const [isProcessing, setIsProcessing] = useState(false)

  const [count, setCount] = useState(1)
  const [renewCouponApplied, setRenewCouponApplied] = useState(false)
  const [shouldCountFreight, setShouldCountFreight] = useState(false)
  const [promoteCode, setPromoteCode] = useState(
    /** @type {string | null} */ (null)
  )

  const [ordererValues, setOrdererValues] = useState(
    /** @type {OrderValues} */ ({
      username: '',
      cellphone: '',
      phone: '',
      phoneExt: '',
      address: '',
      email: '',
    })
  )

  const [recipientValues, setRecipientValues] = useState(
    /** @type {RecipientValues} */ ({
      username: '',
      cellphone: '',
      phone: '',
      phoneExt: '',
      address: '',
    })
  )

  const [paymentPayload, setPaymentPayload] = useState({
    MerchantID: '',
    TradeInfo: '',
    TradeSha: '',
    Version: '',
  })

  const [sameAsOrderer, setSameAsOrderer] = useState(false)
  const [isAcceptedConditions, setIsAcceptedConditions] = useState(false)
  const [receiptOption, setReceiptOption] = useState(
    /** @type {ReceiptOptionEnum} */ (null)
  )
  const [receiptCheckRequested, setReceiptCheckRequested] = useState(false)
  const showWarning = receiptCheckRequested && receiptOption === null

  const [receiptData, setReceiptData] = useState(
    /** @type {Data | null} */ (null)
  ) // update the receiptData state

  const checkValidation = () => {
    let recipient = recipientValues //收件者資料
    if (sameAsOrderer) {
      recipient = { ...ordererValues } //收件者同訂購人資訊
    }

    if (
      checkOrdererValues(ordererValues) &&
      checkRecipientValues(recipient) &&
      isAcceptedConditions &&
      receiptOption !== null
    ) {
      return true
    } else {
      return false
    }
  }

  const formateOrderPayload = () => {
    const { code: merchandiseName, title: orderDesc } =
      getPlanInfoByIdAndShouldFreight(plan, shouldCountFreight)

    const promoteCodeStr = promoteCode ? `MR${promoteCode}` : ''
    const donateOption =
      receiptOption === RECEIPT_OPTION.DONATE &&
      receiptData?.value &&
      typeof receiptData.value === 'object' &&
      'code' in receiptData.value
        ? receiptData.value
        : null
    const loveCode = donateOption ? Number(donateOption.code) : null
    const receiptType = receiptOption === RECEIPT_OPTION.TRIPPLE ? 'B2B' : 'B2C'
    const tripleOption =
      receiptOption === RECEIPT_OPTION.TRIPPLE &&
      receiptData?.value &&
      typeof receiptData.value === 'object'
        ? receiptData.value
        : null
    const buyerName =
      tripleOption && '抬頭' in tripleOption ? tripleOption['抬頭'] : ''
    const buyerUBN =
      tripleOption && '統一編號' in tripleOption ? tripleOption['統一編號'] : ''

    let carrierType = '' //載具類別
    let carrierNum = '' //載具編號
    let recipient = recipientValues //收件者資料

    if (sameAsOrderer) {
      recipient = { ...ordererValues }
    }

    if (receiptOption === RECEIPT_OPTION.WITH_CARRIER) {
      switch (receiptData?.name) {
        case '二聯式發票（含載具）- 手機條碼':
          carrierType = '0'
          carrierNum = /** @type {string}*/ (receiptData.value)
          break
        case '二聯式發票（含載具）- 自然人憑證':
          carrierType = '1'
          carrierNum = /** @type {string}*/ (receiptData.value)
          break
        case '二聯式發票（含載具）- 電子發票載具':
          carrierType = '2'
          carrierNum = ordererValues.email
          break
        default:
          carrierNum = ''
          carrierType = ''
          break
      }
    }

    return {
      merchandiseName,
      orderDesc,
      promoteCodeStr,
      loveCode,
      receiptType,
      buyerName,
      buyerUBN,
      carrierNum,
      carrierType,
      recipient,
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isProcessing) return

    setReceiptCheckRequested(true)
    if (receiptOption === null) return

    // 下拉選單已用 required 擋下送出；這裡再擋一次，避免明細沒填仍打 API
    if (getInvoiceDetailError(receiptOption, receiptData)) {
      return
    }

    // Check form validity again: if invalid, redirect to return fail page
    if (!checkValidation()) {
      setIsProcessing(false)
      router.push(`/papermag/return?order-fail=true`)
      return
    }

    setIsProcessing(true)

    const {
      merchandiseName,
      orderDesc,
      promoteCodeStr,
      loveCode,
      receiptType,
      buyerName,
      buyerUBN,
      carrierNum,
      carrierType,
      recipient,
    } = formateOrderPayload()

    // If everything is valid, proceed with submitting the form data
    // carry encrypted paymentPayload and submit to newebpay
    const requestBody = {
      data: {
        desc: orderDesc, //訂單描述
        comment: '', //約定事項
        merchandise: {
          connect: {
            code: merchandiseName, //商品名稱
          },
        },
        promoteCode: promoteCodeStr, //使用優惠碼
        itemCount: count, //商品數量
        purchaseDatetime: new Date(), // 訂購時間
        purchaseName: ordererValues.username, //購買者姓名
        purchaseAddress: ordererValues.address, //購買者地址
        purchaseEmail: ordererValues.email, //購買者信箱
        purchaseMobile: ordererValues.cellphone, //購買者手機
        purchasePhone: `${ordererValues.phone} ${ordererValues.phoneExt}`, //購買者電話
        receiveName: recipient.username, //收件者姓名
        receiveAddress: recipient.address, //收件者地址
        receiveMobile: recipient.cellphone, //收件者手機
        receivePhone: `${recipient.phone} ${recipient.phoneExt}`, //收件者電話
        category: receiptType, //發票種類
        loveCode: loveCode, // 捐贈碼
        carrierType: carrierType, //載具類別
        carrierNum: carrierNum, //載具編號（二聯式發票）
        buyerName: buyerName, //買受人名稱（三聯式發票）
        buyerUBN: buyerUBN, //買受人統一編號（三聯式發票）
      },
    }

    try {
      const { data } = await axios.post(
        `${window.location.origin}/api/papermag`,
        requestBody
      )
      if (data?.status !== 'success') {
        console.error(data.message)
        router.push(`/papermag/return?order-fail=true`)
      }

      setPaymentPayload(data.data)
    } catch (err) {
      setIsProcessing(false)

      const errorReport = generateErrorReportInfo(err, {
        referrer: getReferrer(),
      })
      sendErrorLog(errorReport)

      return
    }

    // 為了確保資料先填入 form 中
    let intervalId = window.setInterval(() => {
      if (formMerchantIDRef.current) {
        const merchantId = formMerchantIDRef.current.value

        if (merchantId) {
          formMerchantIDRef.current.form.submit()
          setIsProcessing(false)
          clearInterval(intervalId) // 停止 interval
        }
      }
    }, SECOND)
  }

  return (
    <>
      <Form onSubmit={handleSubmit}>
        <LeftWrapper>
          <MerchandiseItem count={count} setCount={setCount} plan={plan} />
          <ApplyDiscount
            setRenewCouponApplied={setRenewCouponApplied}
            renewCouponApplied={renewCouponApplied}
            promoteCode={promoteCode}
            setPromoteCode={setPromoteCode}
          />
          <Orderer
            ordererValues={ordererValues}
            setOrdererValues={setOrdererValues}
          />
          <Recipient
            recipientValues={recipientValues}
            setRecipientValues={setRecipientValues}
            sameAsOrderer={sameAsOrderer}
            setSameAsOrderer={setSameAsOrderer}
            ordererValues={ordererValues}
          />
          <Shipping
            shouldCountFreight={shouldCountFreight}
            setShouldCountFreight={setShouldCountFreight}
          />
          <Receipt
            receiptOption={receiptOption}
            setReceiptOption={setReceiptOption}
            showWarning={showWarning}
            onReceiptDataChange={setReceiptData}
          />
          <AcceptingTermsAndConditions
            isAcceptedConditions={isAcceptedConditions}
            setIsAcceptedConditions={setIsAcceptedConditions}
          />
          <CheckoutBtn
            isAcceptedConditions={isAcceptedConditions}
            isProcessing={isProcessing}
            onCheckoutAttempt={() => setReceiptCheckRequested(true)}
          />
        </LeftWrapper>
        <RightWrapper>
          <PurchaseInfo
            count={count}
            plan={plan}
            renewCouponApplied={renewCouponApplied}
            shouldCountFreight={shouldCountFreight}
          />
        </RightWrapper>
      </Form>

      <NewebpayForm
        merchantId={paymentPayload.MerchantID}
        tradeInfo={paymentPayload.TradeInfo}
        tradeSha={paymentPayload.TradeSha}
        version={paymentPayload.Version}
        newebpayApiUrl={NEWEBPAY_PAPERMAG_API_URL}
        ref={formMerchantIDRef}
      />
    </>
  )
}
